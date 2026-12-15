const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

process.env.APPOINTMENTS_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "appt-")), "a.json");
const svc = require("../services/appointmentService");
const { getSlots } = require("../services/slotService");

const NOW = new Date(2026, 11, 15, 9, 0); // 15 Dec 2026, 09:00 local
const slots = getSlots(NOW);
const valid = { patientName: "Ravi Kumar", phone: "9876543210", doctorId: "anjali-rao", slotId: slots[0].id };
const reset = () => fs.writeFileSync(process.env.APPOINTMENTS_FILE, "[]");

test("slots start with 15 Dec, 10:00 AM and skip past times", () => {
  assert.strictEqual(slots[0].label, "15 Dec, 10:00 AM");
  const afternoon = getSlots(new Date(2026, 11, 15, 12, 0));
  assert.strictEqual(afternoon[0].label, "15 Dec, 02:00 PM");
});

test("201 on a valid booking", () => {
  reset();
  const r = svc.bookAppointment(valid, NOW);
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.body.appointment.id, "APT1001");
  assert.strictEqual(r.body.appointment.doctor, "Dr. Anjali Rao");
});

test("409 when the same doctor and slot are booked again", () => {
  reset();
  svc.bookAppointment(valid, NOW);
  const r = svc.bookAppointment({ ...valid, patientName: "Asha", phone: "9123456780" }, NOW);
  assert.strictEqual(r.status, 409);
  assert.match(r.body.message, /already booked/);
});

test("same slot with a different doctor is allowed", () => {
  reset();
  svc.bookAppointment(valid, NOW);
  const r = svc.bookAppointment({ ...valid, phone: "9123456780", doctorId: "meera-nair" }, NOW);
  assert.strictEqual(r.status, 201);
});

test("409 when the same phone double-books one time", () => {
  reset();
  svc.bookAppointment(valid, NOW);
  const r = svc.bookAppointment({ ...valid, doctorId: "meera-nair" }, NOW);
  assert.strictEqual(r.status, 409);
});

test("400 cases", () => {
  reset();
  assert.strictEqual(svc.bookAppointment({ ...valid, phone: "987654321" }, NOW).status, 400); // 9 digits
  assert.strictEqual(svc.bookAppointment({ ...valid, phone: "1234567890" }, NOW).status, 400); // bad prefix
  assert.strictEqual(svc.bookAppointment({ ...valid, patientName: "  " }, NOW).status, 400);
  assert.strictEqual(svc.bookAppointment({ ...valid, doctorId: "nobody" }, NOW).status, 400);
  assert.strictEqual(svc.bookAppointment({ ...valid, slotId: "2020-01-01T10:00" }, NOW).status, 400);
  assert.strictEqual(svc.bookAppointment({ ...valid, patientName: { a: 1 } }, NOW).status, 400);
  assert.strictEqual(svc.bookAppointment(undefined, NOW).status, 400);
  const r = svc.bookAppointment({}, NOW);
  assert.strictEqual(r.body.errors.length, 4);
});

test("ids keep increasing after a cancellation", () => {
  reset();
  svc.bookAppointment(valid, NOW);
  svc.bookAppointment({ ...valid, doctorId: "meera-nair" , phone: "9123456780" }, NOW);
  svc.cancelAppointment("apt1001");
  const r = svc.bookAppointment({ ...valid, patientName: "Third", phone: "9000000001" }, NOW);
  assert.strictEqual(r.body.appointment.id, "APT1003");
});

test("cancelled slot becomes available again", () => {
  reset();
  svc.bookAppointment(valid, NOW);
  assert.strictEqual(svc.slotsForDoctor("anjali-rao", NOW)[0].available, false);
  svc.cancelAppointment("APT1001");
  assert.strictEqual(svc.slotsForDoctor("anjali-rao", NOW)[0].available, true);
});

test("phone numbers are masked when reading back", () => {
  reset();
  svc.bookAppointment(valid, NOW);
  assert.strictEqual(svc.getAppointment("apt1001").phone, "98******10");
  assert.strictEqual(svc.listAppointments()[0].phone, "98******10");
  assert.strictEqual(svc.getAppointment("APT9999"), null);
});

test("corrupt data file is set aside, not fatal", () => {
  fs.writeFileSync(process.env.APPOINTMENTS_FILE, "{oops");
  assert.deepStrictEqual(svc.listAppointments(), []);
});
