const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    // Short title describing the reported incident.
    title: {
      type: String,
      required: [true, "A report title is required."],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    // Type of emergency reported.
    disasterType: {
      type: String,
      required: [true, "Choose an incident type."],
      enum: ["Wildfire", "Flood", "Storm", "Earthquake", "Other"],
    },
    // Place where the incident occurred.
    location: {
      type: String,
      required: [true, "A location is required."],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    // Urgency level used to prioritize the response.
    severity: {
      type: String,
      required: [true, "Choose a priority."],
      enum: ["Low", "Medium", "High"],
    },
    // Additional information about the incident.
    description: {
      type: String,
      required: [true, "A description is required."],
      trim: true,
      minlength: 8,
      maxlength: 1000,
    },
    // Current stage of the incident response.
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending",
    },
    // User who submitted this report.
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

reportSchema.index({ status: 1, severity: 1, createdAt: -1 });

module.exports = mongoose.model("Report", reportSchema);
