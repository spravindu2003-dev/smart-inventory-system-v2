const { Router } = require("express");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const authController = require("../controllers/authController");

const router = Router();

router.post("/login", authController.login);
router.post("/register", auth, rbac("owner"), authController.register);
router.get("/me", auth, authController.getMe);
router.put("/password", auth, authController.changePassword);

module.exports = router;
