const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/admin");
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  getAdminStats,
} = require("../controllers/admin");

router.use(auth, adminOnly);

router.get("/users", listUsers);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

router.get("/stats", getAdminStats);

module.exports = router;
