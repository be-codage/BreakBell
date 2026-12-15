// Doctors and slots are referenced by stable IDs, never by display text.
const DOCTORS = [
  { id: "anjali-rao", name: "Dr. Anjali Rao", specialty: "Cardiology" },
  { id: "vikram-sharma", name: "Dr. Vikram Sharma", specialty: "Dermatology" },
  { id: "meera-nair", name: "Dr. Meera Nair", specialty: "General Medicine" },
  { id: "karthik-reddy", name: "Dr. Karthik Reddy", specialty: "Orthopedics" },
];

const SLOT_TIMES = ["10:00", "11:30", "14:00", "16:30"]; // 24h, clinic local time
const DAYS_AHEAD = 3; // today + next 2 days

module.exports = { DOCTORS, SLOT_TIMES, DAYS_AHEAD };
