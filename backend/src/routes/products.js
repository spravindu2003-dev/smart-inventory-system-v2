const { Router } = require("express");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const productController = require("../controllers/productController");

const router = Router();

router.use(auth);

router.get("/", productController.list);
router.get("/:id", productController.get);
router.post("/", rbac("owner", "manager"), productController.create);
router.put("/:id", rbac("owner", "manager"), productController.update);
router.delete("/:id", rbac("owner"), productController.remove);
router.patch("/:id/restore", rbac("owner", "manager"), productController.restore);

module.exports = router;
