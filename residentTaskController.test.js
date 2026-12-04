const test = require("node:test");
const assert = require("node:assert/strict");
const ResidentTask = require("../models/ResidentTask");
const { getResidentTasks } = require("../src/controllers/residentTaskController");

async function listTasksAs(user) {
  const originalFind = ResidentTask.find;
  let filters;
  const residentTasks = [{ title: "Test request" }];
  ResidentTask.find = (query) => {
    filters = query;
    return {
      populate() {
        return this;
      },
      sort() {
        return Promise.resolve(residentTasks);
      },
    };
  };
  const response = {
    body: null,
    json(body) {
      this.body = body;
      return this;
    },
  };

  try {
    await getResidentTasks({ user }, response);
    return { filters, response, residentTasks };
  } finally {
    ResidentTask.find = originalFind;
  }
}

test("residents can list only their own help requests", async () => {
  const residentId = "resident-account-id";
  const { filters, response, residentTasks } = await listTasksAs({
    _id: residentId,
    role: "Resident",
  });

  assert.deepEqual(filters, { createdBy: residentId });
  assert.deepEqual(response.body.residentTasks, residentTasks);
});

test("Managers can list all resident help requests", async () => {
  const { filters } = await listTasksAs({
    _id: "manager-account-id",
    role: "Manager",
  });

  assert.deepEqual(filters, {});
});
