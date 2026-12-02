const Resource = require("../../models/Resource");
const { sendControllerError } = require("../utils/http");

const EDITABLE_FIELDS = [ "resourceName","quantity","location", "category", "status"];

// Add a supply to the inventory.
async function createResource(req, res) {
  try {
    const resource = await Resource.create({
      resourceName: req.body.resourceName,
      quantity: req.body.quantity,
      location: req.body.location,
      category: req.body.category,
      status: req.body.status,
    });

    return res.status(201).json({ success: true, resource });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// List supplies in category and name order.
async function getResources(req, res) {
  try {
    const resources = await Resource.find().sort({ category: 1, resourceName: 1 });

    return res.json({ success: true, count: resources.length, resources });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Find one supply by its database ID.
async function getResourceById(req, res) {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: "Resource not found." });
    }

    return res.json({ success: true, resource });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Update only fields supported by the inventory API.
async function updateResource(req, res) {
  try {
    const updates = {};
    for (const field of EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const resource = await Resource.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!resource) {
      return res.status(404).json({ success: false, message: "Resource not found." });
    }

    return res.json({ success: true, resource });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Remove a supply from the inventory.
async function deleteResource(req, res) {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: "Resource not found." });
    }

    return res.json({ success: true, message: "Resource removed." });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

module.exports = {createResource,getResources,getResourceById,updateResource,deleteResource};
