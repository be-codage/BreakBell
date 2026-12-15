const { SLOT_TIMES, DAYS_AHEAD } = require("../config/clinic");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

function formatLabel(date) {
  const h = date.getHours();
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${pad(date.getDate())} ${MONTHS[date.getMonth()]}, ${pad(hour12)}:${pad(date.getMinutes())} ${h < 12 ? "AM" : "PM"}`;
}

// Slots are generated from the current date, so they never go stale.
// Slot id looks like "2026-12-15T10:00" and stays valid in stored data forever.
function getSlots(now = new Date()) {
  const slots = [];
  for (let d = 0; d < DAYS_AHEAD; d++) {
    for (const time of SLOT_TIMES) {
      const [hh, mm] = time.split(":").map(Number);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, hh, mm);
      if (start <= now) continue; // can't book a time that has passed
      const id = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}T${pad(hh)}:${pad(mm)}`;
      slots.push({ id, label: formatLabel(start) });
    }
  }
  return slots;
}

module.exports = { getSlots, formatLabel };
