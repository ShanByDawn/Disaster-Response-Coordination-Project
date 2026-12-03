const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const User = require("../models/User");
const {
  registerUser,
  reviewManagerRequest,
} = require("../src/controllers/authController");

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("public Manager registration creates a Resident pending approval", async () => {
  const originalCreate = User.create;
  const originalSecret = process.env.JWT_SECRET;
  let createdUser;

  User.create = async (user) => {
    createdUser = user;
    return { ...user, _id: new mongoose.Types.ObjectId() };
  };
  process.env.JWT_SECRET = "test-signing-secret";

  const response = createResponse();

  try {
    await registerUser(
      {
        body: {
          name: "New Coordinator",
          email: "coordinator@example.com",
          password: "a-secure-password",
          role: "Manager",
        },
      },
      response,
    );

    assert.equal(response.statusCode, 201);
    assert.equal(createdUser.role, "Resident");
    assert.equal(createdUser.managerRequestStatus, "Pending");
    assert.equal(response.body.user.role, "Resident");
    assert.equal(response.body.user.managerRequestStatus, "Pending");
  } finally {
    User.create = originalCreate;
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});

test("approving a pending Manager request grants Manager role", async () => {
  const originalFindOneAndUpdate = User.findOneAndUpdate;
  const approvedUser = {
    _id: new mongoose.Types.ObjectId(),
    name: "New Coordinator",
    email: "coordinator@example.com",
    role: "Manager",
    managerRequestStatus: "Approved",
  };
  let updateQuery;
  let update;
  User.findOneAndUpdate = async (query, changes) => {
    updateQuery = query;
    update = changes;
    return approvedUser;
  };
  const response = createResponse();

  try {
    await reviewManagerRequest(
      { params: { id: String(approvedUser._id) }, body: { action: "approve" } },
      response,
    );

    assert.deepEqual(updateQuery, {
      _id: String(approvedUser._id),
      role: "Resident",
      managerRequestStatus: "Pending",
    });
    assert.equal(update.role, "Manager");
    assert.equal(update.managerRequestStatus, "Approved");
    assert.equal(response.body.user.role, "Manager");
  } finally {
    User.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test("manager request review rejects unsupported actions", async () => {
  const originalFindOneAndUpdate = User.findOneAndUpdate;
  User.findOneAndUpdate = async () => {
    throw new Error("An invalid review action must not update a user.");
  };
  const response = createResponse();

  try {
    await reviewManagerRequest(
      { params: { id: "unused" }, body: { action: "promote" } },
      response,
    );

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.success, false);
  } finally {
    User.findOneAndUpdate = originalFindOneAndUpdate;
  }
});
