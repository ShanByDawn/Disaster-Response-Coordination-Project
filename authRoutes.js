const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser,
  getVolunteers,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);

// Require a signed-in user to access their account details.
router.get("/me", authMiddleware, getCurrentUser);

// Only managers can view the volunteer list.
router.get("/volunteers", authMiddleware, roleMiddleware("Manager"), getVolunteers);

module.exports = router;