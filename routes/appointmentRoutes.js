const express = require("express");
const { DOCTORS } = require("../config/clinic");
const { getSlots } = require("../services/slotService");
const svc = require("../services/appointmentService");

const router = express.Router();
const notFound = (res) => res.status(404).json({ statusLabel: "404 Not found", title: "Not found", message: "Appointment ID not found." });

router.get("/meta", (req, res) => {
  res.json({ doctors: DOCTORS, slots: getSlots() });
});

router.get("/slots", (req, res) => {
  if (!DOCTORS.some((d) => d.id === req.query.doctorId)) {
    return res.status(400).json({ statusLabel: "400 Bad request", title: "Check your request", message: "A valid doctorId is required." });
  }
  res.json(svc.slotsForDoctor(req.query.doctorId));
});

router.get("/appointments", (req, res) => {
  res.json(svc.listAppointments({ doctorId: req.query.doctorId }));
});

router.get("/appointments/:id", (req, res) => {
  const appointment = svc.getAppointment(req.params.id);
  return appointment ? res.json(appointment) : notFound(res);
});

router.post("/appointments", (req, res) => {
  const result = svc.bookAppointment(req.body);
  if (result.status === 201) res.location(`/api/appointments/${result.body.appointment.id}`);
  res.status(result.status).json(result.body);
});

router.delete("/appointments/:id", (req, res) => {
  const removed = svc.cancelAppointment(req.params.id);
  if (!removed) return notFound(res);
  res.json({ statusLabel: "200 OK", title: "Appointment cancelled", message: `${removed.id} has been cancelled.`, appointment: removed });
});

module.exports = router;
