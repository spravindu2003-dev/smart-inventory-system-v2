const { Router } = require("express");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const saleController = require("../controllers/saleController");

const router = Router();

router.use(auth);

router.get("/", saleController.list);
router.get("/:id", saleController.get);
router.post("/", rbac("owner", "manager", "cashier"), saleController.create);
router.post("/:id/undo", rbac("owner", "manager"), saleController.undo);

module.exports = router;
