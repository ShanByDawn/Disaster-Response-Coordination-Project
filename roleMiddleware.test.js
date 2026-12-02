const test = require("node:test");
const assert = require("node:assert/strict");
const roleMiddleware = require("../src/middleware/roleMiddleware");

function invokeMiddleware(user, ...roles) {
  const result = { statusCode: null, body: null, continued: false };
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

  roleMiddleware(...roles)(
    { user },
    response,
    () => { result.continued = true; },
  );
  return result;
}

test("role gate rejects requests without an authenticated user", () => {
  const result = invokeMiddleware(null, "Manager");

  assert.equal(result.statusCode, 401);
  assert.equal(result.continued, false);
});

test("role gate rejects a user without the required role", () => {
  const result = invokeMiddleware({ role: "Resident" }, "Manager");

  assert.equal(result.statusCode, 403);
  assert.equal(result.continued, false);
});

test("role gate accepts an allowed role and flattened role lists", () => {
  const result = invokeMiddleware({ role: "Volunteer" }, ["Manager", "Volunteer"]);

  assert.equal(result.statusCode, null);
  assert.equal(result.continued, true);
});
