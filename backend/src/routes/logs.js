const { Router } = require("express");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const logController = require("../controllers/logController");

const router = Router();

router.use(auth, rbac("owner", "manager"));

router.get("/", logController.list);
router.get("/:id", logController.list);

module.exports = router;
