const { ForbiddenError } = require("../utils/errors");
const prisma = require("../../prismaClient");

async function logUnauthorizedAccess({ user, method, path, role }) {
  try {
    const routeLabel = `${method} ${path}`;
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        username: user.username,
        action: "UNAUTHORIZED_ACCESS",
        entityType: "route",
        description: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} attempted to access ${routeLabel}`,
        metadata: {
          method,
          path,
          requiredRole: role,
          userRole: user.role,
        },
      },
    });
  } catch (err) {
    console.error("[RBAC] Failed to log unauthorized access:", err.message);
  }
}

function rbac(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user) {
      return next(new ForbiddenError("Not authenticated"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      const routePath = req.originalUrl || req.url;
      await logUnauthorizedAccess({
        user: req.user,
        method: req.method,
        path: routePath,
        role: allowedRoles.join(", "),
      });
      return next(new ForbiddenError("Insufficient permissions"));
    }

    next();
  };
}

module.exports = rbac;
