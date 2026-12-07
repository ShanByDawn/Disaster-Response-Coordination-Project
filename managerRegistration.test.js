const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const User = require("../models/User");
const { registerUser } = require("../src/controllers/authController");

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

async function runRegistration(body) {
  const originalSecret = process.env.JWT_SECRET;
  const originalCreate = User.create;
  let createdUser;
  let createCount = 0;
  const response = createResponse();

  process.env.JWT_SECRET = "test-signing-secret";
  User.create = async (user) => {
    createCount += 1;
    createdUser = { ...user, _id: new mongoose.Types.ObjectId() };
    return createdUser;
  };

  try {
    await registerUser({ body }, response);
    return { response, createdUser, createCount };
  } finally {
    User.create = originalCreate;
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
}

test("Manager selection creates a Resident account for owner provisioning", async () => {
  const { response, createdUser, createCount } = await runRegistration({
    name: "New Coordinator",
    email: "coordinator@example.com",
    password: "a-secure-password",
    role: "Manager",
  });

  assert.equal(response.statusCode, 201);
  assert.equal(createdUser.role, "Resident");
  assert.equal(createdUser.requestedRole, "Manager");
  assert.equal(response.body.user.role, "Resident");
  assert.equal(response.body.user.requestedRole, "Manager");
  assert.equal(createCount, 1);
});

test("Resident and Volunteer registration keep their selected roles", async (t) => {
  for (const role of ["Resident", "Volunteer"]) {
    await t.test(role, async () => {
      const { response, createdUser } = await runRegistration({
        name: "Community Member",
        email: `${role.toLowerCase()}@example.com`,
        password: "a-secure-password",
        role,
      });

      assert.equal(response.statusCode, 201);
      assert.equal(createdUser.role, role);
      assert.equal(createdUser.requestedRole, null);
      assert.equal(response.body.user.role, role);
      assert.equal(response.body.user.requestedRole, null);
    });
  }
});
