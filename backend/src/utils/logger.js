const prisma = require("../../prismaClient");

async function createActivityLog({ userId, username, action, entityType, entityId, description, metadata }) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: userId || null,
        username,
        action,
        entityType,
        entityId: entityId || null,
        description,
        metadata: metadata || undefined,
      },
    });
  } catch (error) {
    console.error("[LOGGER] Failed to create activity log:", error.message);
  }
}

module.exports = { createActivityLog };
