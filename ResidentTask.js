const mongoose = require("mongoose");

const residentTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "A request title is required."],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, "Please describe the help you need."],
      trim: true,
      minlength: 8,
      maxlength: 1000,
    },
    location: {
      type: String,
      required: [true, "A location is required."],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

residentTaskSchema.index({ createdBy: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("ResidentTask", residentTaskSchema);
