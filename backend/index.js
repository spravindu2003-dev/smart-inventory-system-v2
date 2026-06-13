const express = require("express");
const cors = require("cors");
require("dotenv").config();

const prisma = require("./prismaClient");

const app = express();

app.use(cors());
app.use(express.json());

/*
-----------------------------------
TEST ROUTE
-----------------------------------
*/
app.get("/", (req, res) => {
  res.send("SmartInventorySystem Backend is running 🚀");
});

/*
-----------------------------------
PRODUCTS - GET
-----------------------------------
*/
app.get("/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

/*
-----------------------------------
PRODUCTS - CREATE
-----------------------------------
*/
app.post("/products", async (req, res) => {
  try {
    const { name, price, qty, minQty, note } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        price: Number(price),
        qty: Number(qty),
        minQty: minQty ? Number(minQty) : 5,
        note: note || "",
      },
    });

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: "Failed to add product" });
  }
});

/*
-----------------------------------
PRODUCTS - UPDATE
-----------------------------------
*/
app.put("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, qty, minQty, note, status } = req.body;

    const updated = await prisma.product.update({
      where: { id: Number(id) },
      data: {
        name,
        price: Number(price),
        qty: Number(qty),
        minQty: minQty ? Number(minQty) : 5,
        note,
        status,
      },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

/*
-----------------------------------
PRODUCTS - DELETE
-----------------------------------
*/
app.delete("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await prisma.product.delete({
      where: { id: Number(id) },
    });

    res.json({
      message: "Product deleted",
      product: deleted,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

/*
-----------------------------------
SALES - CREATE
-----------------------------------
*/
app.post("/sales", async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await prisma.product.findUnique({
      where: { id: Number(productId) },
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.qty < quantity) {
      return res.status(400).json({ error: "Not enough stock" });
    }

    const totalPrice = product.price * quantity;

    const sale = await prisma.sale.create({
      data: {
        productName: product.name,
        quantity: Number(quantity),
        unitPrice: product.price,
        totalPrice,
      },
    });

    await prisma.product.update({
      where: { id: Number(productId) },
      data: {
        qty: product.qty - Number(quantity),
      },
    });

    res.json({
      message: "Sale completed successfully",
      sale,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to process sale" });
  }
});

/*
-----------------------------------
SALES - GET HISTORY
-----------------------------------
*/
app.get("/sales", async (req, res) => {
  try {
    const sales = await prisma.sale.findMany({
      orderBy: { date: "desc" },
    });

    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sales" });
  }
});

/*
-----------------------------------
DASHBOARD STATS (SMART FEATURE)
-----------------------------------
*/
app.get("/dashboard", async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    const sales = await prisma.sale.findMany();

    const totalProducts = products.length;
    const totalSales = sales.length;

    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);

    const lowStockProducts = products.filter(
      (p) => p.qty <= p.minQty
    );

    res.json({
      totalProducts,
      totalSales,
      totalRevenue,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

/*
-----------------------------------
START SERVER
-----------------------------------
*/
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});