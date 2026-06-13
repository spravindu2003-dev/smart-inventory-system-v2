const prisma = require("../../prismaClient");
const { NotFoundError, ValidationError } = require("../utils/errors");
const { createActivityLog } = require("../utils/logger");

async function list(req, res, next) {
  try {
    const { search, category, status, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {};
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (category) where.category = category;
    if (status) where.status = status;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        include: { createdBy: { select: { id: true, username: true } } },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({ products, total, page: parseInt(page, 10), limit: take });
  } catch (error) {
    next(error);
  }
}

async function get(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const product = await prisma.product.findUnique({
      where: { id },
      include: { createdBy: { select: { id: true, username: true } } },
    });
    if (!product) throw new NotFoundError("Product");
    res.json({ product });
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const { name, description, sku, category, barcode, price, qty, minQty, maxQty, note } = req.body;

    if (!name || price === undefined || qty === undefined) {
      throw new ValidationError("Name, price, and quantity are required");
    }

    if (sku) {
      const existing = await prisma.product.findUnique({ where: { sku } });
      if (existing) throw new ValidationError("SKU already exists");
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        sku,
        category,
        barcode,
        price: parseFloat(price),
        qty: parseInt(qty, 10),
        minQty: minQty ? parseInt(minQty, 10) : 5,
        maxQty: maxQty ? parseInt(maxQty, 10) : null,
        note: note || "",
        createdById: req.user.id,
      },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "product.created",
      entityType: "product",
      entityId: product.id,
      description: `Created product ${product.name}`,
    });

    await prisma.inventoryTransaction.create({
      data: {
        productId: product.id,
        previousQty: 0,
        newQty: product.qty,
        quantityChange: product.qty,
        type: "restock",
        createdById: req.user.id,
        note: "Initial stock",
      },
    });

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Product");

    const { name, description, sku, category, barcode, price, qty, minQty, maxQty, note, status } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (sku !== undefined) data.sku = sku;
    if (category !== undefined) data.category = category;
    if (barcode !== undefined) data.barcode = barcode;
    if (price !== undefined) data.price = parseFloat(price);
    if (minQty !== undefined) data.minQty = parseInt(minQty, 10);
    if (maxQty !== undefined) data.maxQty = maxQty ? parseInt(maxQty, 10) : null;
    if (note !== undefined) data.note = note;
    if (status !== undefined) data.status = status;

    if (qty !== undefined) {
      const newQty = parseInt(qty, 10);
      const change = newQty - existing.qty;
      data.qty = newQty;

      if (change !== 0) {
        await prisma.inventoryTransaction.create({
          data: {
            productId: id,
            previousQty: existing.qty,
            newQty,
            quantityChange: change,
            type: "adjustment",
            createdById: req.user.id,
            note: note || "Stock adjusted",
          },
        });
      }
    }

    const product = await prisma.product.update({ where: { id }, data });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "product.updated",
      entityType: "product",
      entityId: id,
      description: `Updated product ${product.name}`,
    });

    res.json({ product });
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Product");

    const product = await prisma.product.update({
      where: { id },
      data: { status: "removed" },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "product.removed",
      entityType: "product",
      entityId: id,
      description: `Removed product ${product.name}`,
    });

    res.json({ product });
  } catch (error) {
    next(error);
  }
}

async function restore(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Product");

    const product = await prisma.product.update({
      where: { id },
      data: { status: "active" },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "product.restored",
      entityType: "product",
      entityId: id,
      description: `Restored product ${product.name}`,
    });

    res.json({ product });
  } catch (error) {
    next(error);
  }
}

module.exports = { list, get, create, update, remove, restore };
