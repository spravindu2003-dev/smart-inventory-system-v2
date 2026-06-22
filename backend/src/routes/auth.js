const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const authController = require("../controllers/authController");
const prisma = require("../../prismaClient");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: async (req, res) => {
    try {
      await prisma.activityLog.create({
        data: {
          userId: null,
          username: req.body?.username || "unknown",
          action: "RATE_LIMIT_EXCEEDED",
          entityType: "rate_limit",
          description: `Rate limit exceeded for IP ${req.ip} on login endpoint`,
          metadata: {
            ip: req.ip,
            userAgent: req.headers["user-agent"] || null,
            username: req.body?.username || null,
          },
        },
      });
    } catch (err) {
      console.error("[RATE_LIMIT] Failed to log violation:", err.message);
    }
    res.status(429).json({ error: "Too many login attempts. Please try again later." });
  },
});

const router = Router();

router.post("/login", loginLimiter, authController.login);
router.post("/register", auth, rbac("owner"), authController.register);
router.get("/me", auth, authController.getMe);
router.put("/password", auth, authController.changePassword);

module.exports = router;
