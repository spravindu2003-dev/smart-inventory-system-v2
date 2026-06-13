const { Router } = require("express");
const auth = require("../middleware/auth");
const dashboardController = require("../controllers/dashboardController");

const router = Router();

router.use(auth);

router.get("/stats", dashboardController.stats);
router.get("/low-stock", dashboardController.lowStock);
router.get("/top-products", dashboardController.topProducts);
router.get("/revenue", dashboardController.revenue);

module.exports = router;
