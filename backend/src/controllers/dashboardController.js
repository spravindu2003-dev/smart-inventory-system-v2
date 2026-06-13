const prisma = require("../../prismaClient");

async function stats(req, res, next) {
  try {
    const [products, activeProducts, removedProducts, sales] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { status: "active" } }),
      prisma.product.count({ where: { status: "removed" } }),
      prisma.sale.findMany({ where: { isUndone: false }, select: { totalPrice: true } }),
    ]);

    const allActive = await prisma.product.findMany({
      where: { status: "active" },
      select: { qty: true, minQty: true },
    });
    const lowStockCount = allActive.filter((p) => p.qty <= p.minQty).length;

    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);

    res.json({
      totalProducts: products,
      activeProducts,
      removedProducts,
      lowStockCount,
      totalSales: sales.length,
      totalRevenue,
    });
  } catch (error) {
    next(error);
  }
}

async function lowStock(req, res, next) {
  try {
    const all = await prisma.product.findMany({
      where: { status: "active" },
      select: { id: true, name: true, qty: true, minQty: true, sku: true },
    });
    const products = all.filter((p) => p.qty <= p.minQty).sort((a, b) => a.qty - b.qty);
    res.json({ products });
  } catch (error) {
    next(error);
  }
}

async function topProducts(req, res, next) {
  try {
    const sales = await prisma.sale.groupBy({
      by: ["productName"],
      _sum: { quantity: true, totalPrice: true },
      where: { isUndone: false },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    });

    const top = sales.map((s) => ({
      productName: s.productName,
      totalSold: s._sum.quantity || 0,
      revenue: s._sum.totalPrice || 0,
    }));

    res.json({ top });
  } catch (error) {
    next(error);
  }
}

async function revenue(req, res, next) {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const sales = await prisma.sale.findMany({
      where: { isUndone: false },
      select: { totalPrice: true, date: true },
      orderBy: { date: "desc" },
    });

    const daily = sales
      .filter((s) => s.date >= startOfDay)
      .reduce((sum, s) => sum + s.totalPrice, 0);

    const weekly = sales
      .filter((s) => s.date >= startOfWeek)
      .reduce((sum, s) => sum + s.totalPrice, 0);

    const monthly = sales
      .filter((s) => s.date >= startOfMonth)
      .reduce((sum, s) => sum + s.totalPrice, 0);

    res.json({ daily, weekly, monthly });
  } catch (error) {
    next(error);
  }
}

module.exports = { stats, lowStock, topProducts, revenue };
