const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../../prismaClient");
const env = require("../config/env");
const { ValidationError, UnauthorizedError } = require("../utils/errors");
const { createActivityLog } = require("../utils/logger");

async function logLoginAttempt({ username, userId, ip, userAgent, success, reason }) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: userId || null,
        username: username || "unknown",
        action: success ? "LOGIN_SUCCESS" : "LOGIN_FAILED",
        entityType: "user",
        entityId: userId || null,
        description: success
          ? `User ${username} logged in successfully`
          : `Failed login attempt for "${username}" - ${reason}`,
        metadata: {
          ip: ip || null,
          userAgent: userAgent || null,
          success,
          reason: reason || null,
        },
      },
    });
  } catch (err) {
    console.error("[AUTH] Failed to log login attempt:", err.message);
  }
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const ip = req.ip || req.connection?.remoteAddress || null;
    const userAgent = req.headers["user-agent"] || null;

    if (!username || !password) {
      await logLoginAttempt({
        username,
        ip,
        userAgent,
        success: false,
        reason: "Missing credentials",
      });
      throw new ValidationError("Username and password are required");
    }

    const user = await prisma.user.findUnique({ where: { username } });

    if (!user) {
      await logLoginAttempt({
        username,
        ip,
        userAgent,
        success: false,
        reason: "Unknown user",
      });
      throw new UnauthorizedError("Invalid credentials");
    }

    if (!user.isActive) {
      await logLoginAttempt({
        username,
        userId: user.id,
        ip,
        userAgent,
        success: false,
        reason: "Inactive account",
      });
      throw new UnauthorizedError("Account is deactivated");
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      await logLoginAttempt({
        username,
        userId: user.id,
        ip,
        userAgent,
        success: false,
        reason: "Invalid password",
      });
      throw new UnauthorizedError("Invalid credentials");
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    await logLoginAttempt({
      username: user.username,
      userId: user.id,
      ip,
      userAgent,
      success: true,
    });

    res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
}

async function register(req, res, next) {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      throw new ValidationError("Username, email, and password are required");
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });

    if (existing) {
      throw new ValidationError("Username or email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: role || "cashier",
      },
    });

    await createActivityLog({
      userId: req.user?.id,
      username: req.user?.username || "system",
      action: "user.created",
      entityType: "user",
      entityId: user.id,
      description: `User ${user.username} created with role ${user.role}`,
    });

    res.status(201).json({
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, username: true, email: true, role: true, isActive: true, createdAt: true },
    });

    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw new ValidationError("Current password and new password are required");
    }

    if (newPassword.length < 6) {
      throw new ValidationError("New password must be at least 6 characters");
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const valid = await bcrypt.compare(currentPassword, user.password);

    if (!valid) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword },
    });

    await createActivityLog({
      userId: req.user.id,
      username: req.user.username,
      action: "user.password_changed",
      entityType: "user",
      entityId: req.user.id,
      description: `User ${req.user.username} changed password`,
    });

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    next(error);
  }
}

module.exports = { login, register, getMe, changePassword };
