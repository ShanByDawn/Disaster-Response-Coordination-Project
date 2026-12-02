const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Report = require("../models/Report");
const Resource = require("../models/Resource");
const Task = require("../models/Task");
const User = require("../models/User");

test("reports reject unsupported incident types", () => {
  const report = new Report({
    title: "Road flooding",
    disasterType: "Tornado",
    location: "East road",
    severity: "High",
    description: "Water is blocking the road.",
    createdBy: new mongoose.Types.ObjectId(),
  });

  assert.ok(report.validateSync().errors.disasterType);
});

test("resource quantities must be whole non-negative numbers", () => {
  const resource = new Resource({
    resourceName: "Water cases",
    quantity: 1.5,
    location: "Community center",
    category: "Water",
  });

  assert.ok(resource.validateSync().errors.quantity);
});

test("tasks require an incident reference and a known progress value", () => {
  const task = new Task({
    taskName: "Deliver water",
    description: "Bring water to the collection point.",
    reportId: new mongoose.Types.ObjectId(),
    progress: "Started",
  });

  assert.ok(task.validateSync().errors.progress);
});

test("users reject roles outside the defined access levels", () => {
  const user = new User({
    name: "Sample User",
    email: "sample@example.com",
    password: "a-secure-password",
    role: "Coordinator",
  });

  assert.ok(user.validateSync().errors.role);
});
