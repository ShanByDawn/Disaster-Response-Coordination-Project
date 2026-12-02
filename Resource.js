const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    // Name of the supply being tracked.
    resourceName: {
      type: String,
      required: [true, "A supply name is required."],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    // Number of whole units currently recorded.
    quantity: {
      type: Number,
      required: [true, "A supply quantity is required."],
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Supply quantity must be a whole number.",
      },
    },
    // Place where the supply is stored.
    location: {
      type: String,
      required: [true, "A storage location is required."],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    // Type of supply, used to organize inventory.
    category: {
      type: String,
      required: true,
      enum: ["Food", "Water", "Medical Supplies", "Shelter", "Other"],
      default: "Food",
    },
    // Whether the supply is currently available.
    status: {
      type: String,
      enum: ["Available", "Unavailable"],
      default: "Available",
    },
  },
  {
    timestamps: true,
  },
);

resourceSchema.index({ category: 1, resourceName: 1 });

module.exports = mongoose.model("Resource", resourceSchema);
