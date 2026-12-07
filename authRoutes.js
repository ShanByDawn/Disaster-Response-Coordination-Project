const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser,
  requestManagerAccess,
  getVolunteers,
  getManagerRequests,
  reviewManagerRequest,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);

// Require a signed-in user to access their account details.
router.get("/me", authMiddleware, getCurrentUser);
router.post("/manager-request", authMiddleware, requestManagerAccess);

// Only managers can view the volunteer list.
router.get("/volunteers", authMiddleware, roleMiddleware("Manager"), getVolunteers);
router.get("/manager-requests", authMiddleware, roleMiddleware("Manager"), getManagerRequests);
router.patch(
  "/manager-requests/:id",
  authMiddleware,
  roleMiddleware("Manager"),
  reviewManagerRequest,
);

module.exports = router;
