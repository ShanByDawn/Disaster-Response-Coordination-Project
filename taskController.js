const Task = require("../../models/Task");
const User = require("../../models/User");
const Report = require("../../models/Report");
const { sendControllerError } = require("../utils/http");

const REPORT_FIELDS = "title disasterType location severity status";
const MANAGER_EDITABLE_FIELDS = [
  "taskName",
  "description",
  "progress",
  "assignedVolunteer",
];

// Create a task linked to an existing report.
async function createTask(req, res) {
  try {
    const report = await Report.findById(req.body.reportId);

    if (!report) {
      return res.status(400).json({ success: false, message: "Choose an existing report." });
    }

    if (req.body.assignedVolunteer) {
      const isVolunteer = await User.exists({
        _id: req.body.assignedVolunteer,
        role: "Volunteer",
      });

      if (!isVolunteer) {
        return res.status(400).json({
          success: false,
          message: "Assigned user must have the Volunteer role.",
        });
      }
    }

    const task = await Task.create({
      taskName: req.body.taskName,
      description: req.body.description,
      reportId: report._id,
      assignedVolunteer: req.body.assignedVolunteer || undefined,
    });

    return res.status(201).json({ success: true, task });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// List tasks with their assigned volunteer and related report details.
async function getTasks(req, res) {
  try {
    const filters = req.user.role === "Manager"
      ? {}
      : { assignedVolunteer: req.user._id };
    const tasks = await Task.find(filters)
      .populate("assignedVolunteer", "name")
      .populate("reportId", REPORT_FIELDS)
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Find one task by its database ID.
async function getTaskById(req, res) {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedVolunteer", "name")
      .populate("reportId", REPORT_FIELDS);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (
      req.user.role === "Volunteer" &&
      String(task.assignedVolunteer?._id || task.assignedVolunteer || "") !==
        String(req.user._id)
    ) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    return res.json({ success: true, task });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Managers can edit task details; volunteers can update only their own task's progress.
async function updateTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (req.user.role === "Manager") {
      if (req.body.assignedVolunteer) {
        const isVolunteer = await User.exists({
          _id: req.body.assignedVolunteer,
          role: "Volunteer",
        });

        if (!isVolunteer) {
          return res.status(400).json({
            success: false,
            message: "Assigned user must have the Volunteer role.",
          });
        }
      }

      for (const field of MANAGER_EDITABLE_FIELDS) {
        if (req.body[field] !== undefined) {
          task[field] =
            field === "assignedVolunteer" && req.body[field] === ""
              ? undefined
              : req.body[field];
        }
      }

      if (req.body.reportId !== undefined) {
        const report = await Report.findById(req.body.reportId);
        if (!report) {
          return res.status(400).json({
            success: false,
            message: "Choose an existing report.",
          });
        }
        task.reportId = report._id;
      }
    } else if (
      req.user.role === "Volunteer" &&
      String(task.assignedVolunteer) === String(req.user._id)
    ) {
      task.progress = req.body.progress;
    } else {
      return res.status(403).json({
        success: false,
        message: "Only the assigned volunteer or a manager can update this task.",
      });
    }

    await task.save();
    return res.json({ success: true, task });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Delete a task.
async function deleteTask(req, res) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    return res.json({ success: true, message: "Task removed." });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

module.exports = {createTask,getTasks,getTaskById,updateTask,deleteTask};
