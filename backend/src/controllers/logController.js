const prisma = require("../../prismaClient");
const { NotFoundError } = require("../utils/errors");

async function list(req, res, next) {
  try {
    const { action, userId, entityType, from, to, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const take = parseInt(limit, 10);

    const where = {};
    if (action) where.action = action;
    if (userId) where.userId = parseInt(userId, 10);
    if (entityType) where.entityType = entityType;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        include: { user: { select: { id: true, username: true } } },
      }),
      prisma.activityLog.count({ where }),
    ]);

    res.json({ logs, total, page: parseInt(page, 10), limit: take });
  } catch (error) {
    next(error);
  }
}

module.exports = { list };
