// HTTP-level tests. Requires `npm install` first (needs Express). Run with: npm test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

process.env.APPOINTMENTS_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "api-")), "a.json");
const app = require("../app");

let server, base;
test.before(async () => {
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

const post = (body, raw) =>
  fetch(`${base}/api/appointments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: raw ?? JSON.stringify(body) });

test("201, 409, 400, cancel, 404 and bad JSON", async () => {
  const meta = await (await fetch(`${base}/api/meta`)).json();
  const body = { patientName: "Ravi Kumar", phone: "9876543210", doctorId: meta.doctors[0].id, slotId: meta.slots[0].id };

  const created = await post(body);
  assert.strictEqual(created.status, 201);
  const { appointment } = await created.json();
  assert.ok(created.headers.get("location").endsWith(appointment.id));

  assert.strictEqual((await post({ ...body, patientName: "Other", phone: "9123456780" })).status, 409);
  assert.strictEqual((await post({ ...body, phone: "12345" })).status, 400);
  assert.strictEqual((await post(null, "{bad json")).status, 400);

  assert.strictEqual((await fetch(`${base}/api/appointments/${appointment.id}`)).status, 200);
  assert.strictEqual((await fetch(`${base}/api/appointments/${appointment.id}`, { method: "DELETE" })).status, 200);
  assert.strictEqual((await fetch(`${base}/api/appointments/${appointment.id}`)).status, 404);
  assert.strictEqual((await fetch(`${base}/api/nope`)).status, 404);
});
