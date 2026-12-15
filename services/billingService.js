const { MENU, GST_RATE_PERCENT, MAX_QTY_PER_ITEM } = require("../config/menu");

// Money is calculated in integer paise to avoid floating point drift
const toRupees = (paise) => paise / 100;

function parseQuantities(parsedBody) {
  const quantities = {};
  for (const item of MENU) {
    const qty = parseInt(parsedBody[item.id], 10);
    quantities[item.id] = Number.isFinite(qty) && qty > 0 ? qty : 0;
  }
  return quantities;
}

function buildOrder(parsedBody) {
  const studentName = String(parsedBody.studentName || "").trim().replace(/\s+/g, " ");
  const quantities = parseQuantities(parsedBody);
  const values = { studentName, quantities };

  if (!studentName) return { error: "Please enter the student name.", values };
  if (studentName.length > 60) return { error: "Student name must be 60 characters or fewer.", values };

  const items = [];
  let subtotalPaise = 0;

  for (const menuItem of MENU) {
    const qty = quantities[menuItem.id];
    if (qty === 0) continue;
    if (!menuItem.available) return { error: `${menuItem.name} is not available right now.`, values };
    if (qty > MAX_QTY_PER_ITEM) {
      return { error: `You can order at most ${MAX_QTY_PER_ITEM} of any item (${menuItem.name}).`, values };
    }
    const linePaise = qty * menuItem.price * 100;
    subtotalPaise += linePaise;
    items.push({ name: menuItem.name, price: menuItem.price, qty, lineTotal: toRupees(linePaise) });
  }

  if (items.length === 0) return { error: "Select at least one item from the counter.", values };

  const gstPaise = Math.round((subtotalPaise * GST_RATE_PERCENT) / 100);

  return {
    order: {
      studentName,
      items,
      subtotal: toRupees(subtotalPaise),
      gst: toRupees(gstPaise),
      total: toRupees(subtotalPaise + gstPaise),
      createdAt: new Date().toISOString(),
    },
  };
}

module.exports = { buildOrder };
