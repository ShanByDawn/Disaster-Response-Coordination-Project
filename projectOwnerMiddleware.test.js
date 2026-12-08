const test = require("node:test");
const assert = require("node:assert/strict");
const projectOwnerMiddleware = require("../src/middleware/projectOwnerMiddleware");

function invokeMiddleware(user) {
  const result = { statusCode: 200, body: null, nextCalled: false };
  const response = {
    status(code) {
      result.statusCode = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };
  projectOwnerMiddleware(
    { user },
    response,
    () => {
      result.nextCalled = true;
    },
  );
  return result;
}

test("project owner middleware allows only the configured owner email", (t) => {
  const originalOwnerEmail = process.env.PROJECT_OWNER_EMAIL;
  process.env.PROJECT_OWNER_EMAIL = "owner@example.com";
  t.after(() => {
    if (originalOwnerEmail === undefined) {
      delete process.env.PROJECT_OWNER_EMAIL;
    } else {
      process.env.PROJECT_OWNER_EMAIL = originalOwnerEmail;
    }
  });

  assert.equal(invokeMiddleware({ email: "OWNER@example.com" }).nextCalled, true);

  const denied = invokeMiddleware({ email: "someone@example.com" });
  assert.equal(denied.statusCode, 403);
  assert.equal(denied.nextCalled, false);
});

test("project owner middleware denies access when no owner email is configured", (t) => {
  const originalOwnerEmail = process.env.PROJECT_OWNER_EMAIL;
  delete process.env.PROJECT_OWNER_EMAIL;
  t.after(() => {
    if (originalOwnerEmail !== undefined) {
      process.env.PROJECT_OWNER_EMAIL = originalOwnerEmail;
    }
  });

  assert.equal(invokeMiddleware({ email: "owner@example.com" }).statusCode, 403);
});
