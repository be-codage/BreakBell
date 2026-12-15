const fs = require("fs");
const path = require("path");

const DATA_FILE = process.env.APPOINTMENTS_FILE || path.join(__dirname, "..", "data", "appointments.json");

function ensureStorage() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]");
}

function readAppointments() {
  ensureStorage();
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8") || "[]");
    if (!Array.isArray(parsed)) throw new Error("not an array");
    return parsed;
  } catch (err) {
    // keep the broken file for inspection rather than crashing or silently wiping it
    const backup = `${DATA_FILE}.corrupt-${Date.now()}`;
    fs.renameSync(DATA_FILE, backup);
    console.error(`appointments file unreadable (${err.message}); moved to ${path.basename(backup)}`);
    fs.writeFileSync(DATA_FILE, "[]");
    return [];
  }
}

function writeAppointments(appointments) {
  ensureStorage();
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(appointments, null, 2));
  fs.renameSync(tmp, DATA_FILE); // atomic swap: a crash mid-write can't corrupt the file
}

module.exports = { readAppointments, writeAppointments };
