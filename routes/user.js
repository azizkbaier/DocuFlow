const express = require("express");
const router = express.Router();

const { 
  login, 
  register, 
  dashboard, 
  getAllUsers,
  getUserProfile,
  updateUserProfile
} = require("../controllers/user");

const authMiddleware = require("../middleware/auth");
const adminOnly = require("../middleware/admin");

// AUTH
router.post("/login", login);
router.post("/register", register);

// PROTECTED ROUTES
router.get("/dashboard", authMiddleware, dashboard);
router.get("/users", authMiddleware, adminOnly, getAllUsers);

// USER PROFILE ROUTES
router.get("/profile", authMiddleware, getUserProfile);
router.put("/profile", authMiddleware, updateUserProfile);

module.exports = router;
