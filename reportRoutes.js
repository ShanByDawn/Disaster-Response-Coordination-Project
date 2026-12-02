const express = require("express");
const router = express.Router();

const {
  createReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
} = require("../controllers/reportController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Create a new disaster report
router.post("/", authMiddleware, createReport);

// Get all disaster reports
router.get("/", authMiddleware, getReports);

// Get a single disaster report by ID
router.get("/:id", authMiddleware, getReportById);

// Update a disaster report
router.put("/:id", authMiddleware, roleMiddleware("Manager"), updateReport);

// Delete a disaster report
router.delete("/:id", authMiddleware, roleMiddleware("Manager"), deleteReport);

module.exports = router;