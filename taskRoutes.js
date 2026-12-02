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

// Get all tasks
router.get("/", authMiddleware, getTasks);

// Get a single task by ID
router.get("/:id", authMiddleware, getTaskById);

// Update a task
router.put("/:id", authMiddleware, updateTask);

// Delete a task (Manager only)
router.delete("/:id", authMiddleware, roleMiddleware("Manager"), deleteTask);

module.exports = router;