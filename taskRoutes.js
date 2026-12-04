const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Create a new task (Manager only)
router.post("/", authMiddleware, roleMiddleware("Manager"), createTask);

// Managers can view all tasks; volunteers can view only their assignments.
router.get("/", authMiddleware, roleMiddleware("Manager", "Volunteer"), getTasks);

// Managers and volunteers can view a task they are allowed to access.
router.get("/:id", authMiddleware, roleMiddleware("Manager", "Volunteer"), getTaskById);

// Update a task
router.put("/:id", authMiddleware, roleMiddleware("Manager", "Volunteer"), updateTask);

// Delete a task (Manager only)
router.delete("/:id", authMiddleware, roleMiddleware("Manager"), deleteTask);

module.exports = router;
