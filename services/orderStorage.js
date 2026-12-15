const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, "[]");
}

function readOrders() {
  ensureStorage();
  try {
    const parsed = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf-8") || "[]");
    if (!Array.isArray(parsed)) throw new Error("orders.json is not an array");
    return parsed;
  } catch (err) {
    // Keep the broken file for inspection instead of crashing or silently wiping it
    const backup = `${ORDERS_FILE}.corrupt-${Date.now()}`;
    fs.renameSync(ORDERS_FILE, backup);
    console.error(`orders.json was unreadable (${err.message}). Moved to ${path.basename(backup)}; starting fresh.`);
    fs.writeFileSync(ORDERS_FILE, "[]");
    return [];
  }
}

function writeOrders(orders) {
  // write to a temp file then rename so a crash mid-write can't corrupt the data
  const tmp = `${ORDERS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2));
  fs.renameSync(tmp, ORDERS_FILE);
}

function getNextOrderId(orders = readOrders()) {
  const highest = orders.reduce((max, o) => {
    const n = parseInt(String(o.orderId).replace("ORD-", ""), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 1000);
  return `ORD-${highest + 1}`;
}

// Assigns the ID and saves in one step so the two can't drift apart
function saveOrder(orderWithoutId) {
  const orders = readOrders();
  const order = { orderId: getNextOrderId(orders), ...orderWithoutId };
  orders.push(order);
  writeOrders(orders);
  return order;
}

function getOrderById(orderId) {
  return readOrders().find((o) => o.orderId === orderId.toUpperCase()) || null;
}

module.exports = { readOrders, saveOrder, getOrderById };
