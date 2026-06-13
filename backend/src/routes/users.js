const { Router } = require("express");
const auth = require("../middleware/auth");
const rbac = require("../middleware/rbac");
const userController = require("../controllers/userController");

const router = Router();

router.use(auth, rbac("owner"));

router.get("/", userController.list);
router.get("/:id", userController.get);
router.put("/:id", userController.update);
router.delete("/:id", userController.remove);

module.exports = router;
