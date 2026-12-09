const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Report = require("../models/Report");
const Resource = require("../models/Resource");
const ResidentTask = require("../models/ResidentTask");
const Task = require("../models/Task");
const User = require("../models/User");

test("CORS allows localhost frontend origins on Vite fallback ports", async (t) => {
  const app = require("../src/app");
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5180",
      "Access-Control-Request-Method": "GET",
    },
  });

  assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5180");
});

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

test("resident help requests reject unsupported status values", () => {
  const task = new ResidentTask({
    title: "Need help clearing debris",
    description: "A fallen tree is blocking the driveway.",
    location: "East road",
    createdBy: new mongoose.Types.ObjectId(),
    status: "Started",
  });

  assert.ok(task.validateSync().errors.status);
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

test("users can hold a pending Manager request without Manager permissions", () => {
  const user = new User({
    name: "Sample User",
    email: "sample@example.com",
    password: "a-secure-password",
    role: "Resident",
    requestedRole: "Manager",
  });

  assert.equal(user.validateSync(), undefined);
  assert.equal(user.role, "Resident");
  assert.equal(user.requestedRole, "Manager");
});
