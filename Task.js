const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    // Name for the volunteer assignment.
    taskName: {
      type: String,
      required: [true, "A task name is required."],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    // Instructions describing what the volunteer should do.
    description: {
      type: String,
      required: [true, "Task instructions are required."],
      trim: true,
      minlength: 5,
      maxlength: 500,
    },
    // Volunteer assigned to the task, if one has been selected.
    assignedVolunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Incident report this task is responding to.
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Report",
      required: [true, "A task must be linked to an incident report."],
    },
    // Current completion stage of the task.
    progress: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  },
);

taskSchema.index({ reportId: 1, progress: 1 });
taskSchema.index({ assignedVolunteer: 1, progress: 1 });

module.exports = mongoose.model("Task", taskSchema);
