const Report = require("../../models/Report");
const Task = require("../../models/Task");
const { sendControllerError } = require("../utils/http");

const UPDATABLE_FIELDS = [ "title","disasterType", "location", "severity", "description","status"];

// Create a report for the signed-in user.
async function createReport(req, res) {
  try {
    const report = await Report.create({
      title: req.body.title,
      disasterType: req.body.disasterType,
      location: req.body.location,
      severity: req.body.severity,
      description: req.body.description,
      createdBy: req.user._id,
    });

    return res.status(201).json({ success: true, report });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Return reports matching the optional filters and search text.
async function getReports(req, res) {
  try {
    const { q, disasterType, status, severity } = req.query;

    if (q !== undefined && (typeof q !== "string" || q.length > 120)) {
      return res.status(400).json({
        success: false,
        message: "Search text must be 120 characters or fewer.",
      });
    }

    const filters = {};
    if (disasterType) filters.disasterType = disasterType;
    if (status) filters.status = status;
    if (severity) filters.severity = severity;

    if (q) {
      // Treat search text literally instead of as a regular expression.
      const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filters.$or = [
        { title: { $regex: escapedQuery, $options: "i" } },
        { location: { $regex: escapedQuery, $options: "i" } },
        { description: { $regex: escapedQuery, $options: "i" } },
      ];
    }

    const reports = await Report.find(filters)
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: reports.length, reports });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Find one report by its database ID.
async function getReportById(req, res) {
  try {
    const report = await Report.findById(req.params.id)
      .populate("createdBy", "name");

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found." });
    }

    return res.json({ success: true, report });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Update only fields that are part of the report API.
async function updateReport(req, res) {
  try {
    const updates = {};
    for (const field of UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const report = await Report.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found." });
    }

    return res.json({ success: true, report });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

// Remove tasks linked to a report when the report is deleted.
async function deleteReport(req, res) {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found." });
    }

    await Task.deleteMany({ reportId: report._id });
    return res.json({ success: true, message: "Report and related tasks removed." });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

module.exports = { createReport,getReports,getReportById,updateReport,deleteReport,};
