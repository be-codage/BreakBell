const APP_CONFIG = {
  name: "BreakBell",
  shortMark: "BB",
  tagline: "Order before the bell · Counter pickup",
  campusLabel: "Geetanjali Campus Canteen",
};

const GST_RATE_PERCENT = 5; // GST 5%
const MAX_QTY_PER_ITEM = 20;
const MAX_BODY_BYTES = 10 * 1024; // 10 KB is plenty for this form

// price is in whole rupees; set available:false to hide an item from ordering
const MENU = [
  { id: "biryani", name: "Veg biryani", price: 120, category: "Main course", prepTime: "8 mins", tag: "Bestseller", available: true },
  { id: "dosa", name: "Masala dosa", price: 60, category: "South Indian", prepTime: "5 mins", tag: "Fresh on tawa", available: true },
  { id: "tea", name: "Tea", price: 15, category: "Beverages", prepTime: "2 mins", tag: "Kulhad style", available: true },
];

module.exports = { APP_CONFIG, GST_RATE_PERCENT, MAX_QTY_PER_ITEM, MAX_BODY_BYTES, MENU };
