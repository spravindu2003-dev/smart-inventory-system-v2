const prisma = require("../../prismaClient");
const bcrypt = require("bcryptjs");
const { NotFoundError, ValidationError } = require("../utils/errors");
const { createActivityLog } = require("../utils/logger");

async function list(req, res, next) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ users });
  } catch (error) {
    next(error);
  }
}

async function get(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, email: true, role: true, isActive: true, createdAt: true },
    });
    if (!user) throw new NotFoundError("User");
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const { username, email, role, isActive, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("User");

    const data = {};
    if (username !== undefined) data.username = username;
    if (email !== undefined) data.email = email;
    if (role !== undefined) data.role = role;
    if (isActive !== undefined) data.isActive = isActive;
    if (password) data.password = await bcrypt.hash(password, 10);

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, username: true, email: true, role: true, isActive: true },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "user.updated",
      entityType: "user",
      entityId: id,
      description: `Updated user ${user.username}`,
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("User");
    if (id === req.user.id) throw new ValidationError("Cannot deactivate yourself");

    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: { id: true, username: true, isActive: true },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "user.deactivated",
      entityType: "user",
      entityId: id,
      description: `Deactivated user ${user.username}`,
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

module.exports = { list, get, update, remove };
