const { Router } = require("express");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const reportController = require("../controllers/reportController");

const router = Router();

router.use(auth, rbac("owner", "manager"));

router.get("/summary", reportController.summary);
router.get("/inventory", reportController.inventory);

module.exports = router;
