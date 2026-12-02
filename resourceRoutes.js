const express = require('express');
const router = express.Router();

const {createResource,getResources,getResourceById, updateResource, deleteResource,
} = require('../controllers/resourceController');

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Create a new resource (manager only)
router.post("/", authMiddleware, roleMiddleware("Manager"), createResource);

// Get a resource by ID
router.get("/:id", authMiddleware, getResourceById);

// Get all resources
router.get("/", authMiddleware, getResources);

// update a resource (manager only)
router.put("/:id", authMiddleware, roleMiddleware("Manager"), updateResource);

// Delete a resource (manager only)
router.delete("/:id", authMiddleware, roleMiddleware("Manager"), deleteResource);

module.exports = router;