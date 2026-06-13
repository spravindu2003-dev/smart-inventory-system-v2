const prisma = require("../../prismaClient");
const { NotFoundError, ValidationError } = require("../utils/errors");
const { createActivityLog } = require("../utils/logger");

async function list(req, res, next) {
  try {
    const { page = 1, limit = 50, from, to } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {};
    if (req.user.role === "cashier") {
      where.soldById = req.user.id;
    }
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        orderBy: { date: "desc" },
        skip,
        take,
        include: {
          product: { select: { id: true, name: true, sku: true } },
          soldBy: { select: { id: true, username: true } },
        },
      }),
      prisma.sale.count({ where }),
    ]);

    res.json({ sales, total, page: parseInt(page, 10), limit: take });
  } catch (error) {
    next(error);
  }
}

async function get(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        product: { select: { id: true, name: true, sku: true } },
        soldBy: { select: { id: true, username: true } },
      },
    });
    if (!sale) throw new NotFoundError("Sale");
    res.json({ sale });
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      throw new ValidationError("Product ID and quantity are required");
    }

    const qty = parseInt(quantity, 10);
    if (qty <= 0) throw new ValidationError("Quantity must be greater than 0");

    const product = await prisma.product.findUnique({ where: { id: parseInt(productId, 10) } });
    if (!product) throw new NotFoundError("Product");
    if (product.status !== "active") throw new ValidationError("Product is not active");
    if (product.qty < qty) throw new ValidationError("Not enough stock");

    const totalPrice = product.price * qty;

    const sale = await prisma.sale.create({
      data: {
        productId: product.id,
        productName: product.name,
        quantity: qty,
        unitPrice: product.price,
        totalPrice,
        soldById: req.user.id,
      },
    });

    await prisma.product.update({
      where: { id: product.id },
      data: { qty: product.qty - qty },
    });

    await prisma.inventoryTransaction.create({
      data: {
        productId: product.id,
        previousQty: product.qty,
        newQty: product.qty - qty,
        quantityChange: -qty,
        type: "sale",
        referenceId: sale.id,
        referenceType: "sale",
        createdById: req.user.id,
        note: `Sold ${qty} units`,
      },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "sale.completed",
      entityType: "sale",
      entityId: sale.id,
      description: `Sold ${qty} x ${product.name} for Rs ${totalPrice}`,
    });

    res.status(201).json({ sale });
  } catch (error) {
    next(error);
  }
}

async function undo(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!sale) throw new NotFoundError("Sale");
    if (sale.isUndone) throw new ValidationError("Sale has already been undone");

    await prisma.$transaction([
      prisma.sale.update({
        where: { id },
        data: { isUndone: true },
      }),
      prisma.product.update({
        where: { id: sale.productId },
        data: { qty: sale.product.qty + sale.quantity },
      }),
      prisma.inventoryTransaction.create({
        data: {
          productId: sale.productId,
          previousQty: sale.product.qty,
          newQty: sale.product.qty + sale.quantity,
          quantityChange: sale.quantity,
          type: "undo",
          referenceId: sale.id,
          referenceType: "sale",
          createdById: req.user.id,
          note: `Undid sale of ${sale.quantity} units`,
        },
      }),
    ]);

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "sale.undone",
      entityType: "sale",
      entityId: id,
      description: `Undid sale of ${sale.quantity} x ${sale.productName}`,
    });

    res.json({ message: "Sale undone, stock restored" });
  } catch (error) {
    next(error);
  }
}

module.exports = { list, get, create, undo };
