const prisma = require("../../prismaClient");

function getDateRange(range) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (range === "daily") return { start, end: now };
  if (range === "weekly") {
    start.setDate(start.getDate() - start.getDay());
    return { start, end: now };
  }
  if (range === "monthly") {
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
  }
  return { start: new Date(0), end: now };
}

async function summary(req, res, next) {
  try {
    const { range = "daily" } = req.query;
    const { start, end } = getDateRange(range);

    const sales = await prisma.sale.findMany({
      where: {
        isUndone: false,
        date: { gte: start, lte: end },
      },
      include: {
        soldBy: { select: { id: true, username: true } },
        product: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
    });

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
    const totalItems = sales.reduce((sum, s) => sum + s.quantity, 0);

    const byProduct = {};
    sales.forEach((s) => {
      if (!byProduct[s.productName]) {
        byProduct[s.productName] = { productName: s.productName, quantity: 0, revenue: 0 };
      }
      byProduct[s.productName].quantity += s.quantity;
      byProduct[s.productName].revenue += s.totalPrice;
    });

    res.json({
      range,
      dateRange: { start, end },
      summary: { totalSales, totalRevenue, totalItems },
      products: Object.values(byProduct).sort((a, b) => b.revenue - a.revenue),
      sales,
    });
  } catch (error) {
    next(error);
  }
}

async function inventory(req, res, next) {
  try {
    const products = await prisma.product.findMany({
      where: { status: "active" },
      select: {
        id: true,
        name: true,
        sku: true,
        qty: true,
        minQty: true,
        price: true,
        category: true,
      },
      orderBy: { name: "asc" },
    });

    const totalValue = products.reduce((sum, p) => sum + p.qty * p.price, 0);
    const totalItems = products.reduce((sum, p) => sum + p.qty, 0);
    const lowStock = products.filter((p) => p.qty <= p.minQty).length;

    res.json({
      summary: { totalProducts: products.length, totalItems, totalValue, lowStock },
      products,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { summary, inventory };
