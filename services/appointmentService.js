const { DOCTORS } = require("../config/clinic");
const { getSlots } = require("./slotService");
const { readAppointments, writeAppointments } = require("./appointmentStorage");

const PHONE_RE = /^[6-9]\d{9}$/; // 10-digit Indian mobile number

const respond = (status, statusLabel, title, message, extra = {}) => ({
  status,
  body: { statusLabel, title, message, ...extra },
});

const badRequest = (errors) =>
  respond(400, "400 Bad request", "Check your details", errors[0], { errors });

const maskPhone = (phone) => `${phone.slice(0, 2)}******${phone.slice(-2)}`;
const publicView = (a) => ({ ...a, phone: maskPhone(a.phone) });

function nextId(appointments) {
  const highest = appointments.reduce((max, a) => {
    const n = parseInt(String(a.id).replace("APT", ""), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 1000);
  return `APT${highest + 1}`;
}

function bookAppointment(rawInput, now = new Date()) {
  const input = rawInput && typeof rawInput === "object" ? rawInput : {};
  // only real strings (phone may also arrive as a JSON number) are accepted, never coerced objects
  const patientName = typeof input.patientName === "string" ? input.patientName.trim().replace(/\s+/g, " ") : "";
  const phone = ["string", "number"].includes(typeof input.phone) ? String(input.phone).trim() : "";
  const doctor = DOCTORS.find((d) => d.id === input.doctorId);
  const slot = getSlots(now).find((s) => s.id === input.slotId);

  const errors = [];
  if (patientName.length < 2 || patientName.length > 60) errors.push("Patient name must be 2 to 60 characters");
  if (!PHONE_RE.test(phone)) errors.push("Phone must be a 10-digit mobile number");
  if (!doctor) errors.push("Please choose a valid doctor");
  if (!slot) errors.push("Please choose a valid upcoming time slot");
  if (errors.length) return badRequest(errors);

  const appointments = readAppointments();

  if (appointments.some((a) => a.doctorId === doctor.id && a.slotId === slot.id)) {
    return respond(409, "409 Conflict", "Slot not available", `${slot.label} is already booked for ${doctor.name}. Pick another slot.`);
  }
  if (appointments.some((a) => a.phone === phone && a.slotId === slot.id)) {
    return respond(409, "409 Conflict", "Double booking", `This phone number already has an appointment at ${slot.label}.`);
  }

  const appointment = {
    id: nextId(appointments),
    patientName,
    phone,
    doctorId: doctor.id,
    doctor: doctor.name,
    specialty: doctor.specialty,
    slotId: slot.id,
    timeSlot: slot.label,
    createdAt: now.toISOString(),
  };
  appointments.push(appointment);
  writeAppointments(appointments);

  return respond(201, "201 Created", "Appointment booked", `${appointment.id} · ${appointment.doctor} · ${appointment.timeSlot}`, { appointment });
}

function listAppointments({ doctorId } = {}) {
  return readAppointments().filter((a) => !doctorId || a.doctorId === doctorId).map(publicView);
}

function getAppointment(id) {
  const found = readAppointments().find((a) => a.id === String(id).toUpperCase());
  return found ? publicView(found) : null;
}

function cancelAppointment(id) {
  const appointments = readAppointments();
  const index = appointments.findIndex((a) => a.id === String(id).toUpperCase());
  if (index === -1) return null;
  const [removed] = appointments.splice(index, 1);
  writeAppointments(appointments);
  return publicView(removed);
}

// Slots for a doctor, each flagged available or booked
function slotsForDoctor(doctorId, now = new Date()) {
  const taken = new Set(readAppointments().filter((a) => a.doctorId === doctorId).map((a) => a.slotId));
  return getSlots(now).map((s) => ({ ...s, available: !taken.has(s.id) }));
}

module.exports = { bookAppointment, listAppointments, getAppointment, cancelAppointment, slotsForDoctor };
