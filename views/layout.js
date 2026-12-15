const fs = require("fs");
const path = require("path");
const { APP_CONFIG } = require("../config/menu");

const STYLES = fs.readFileSync(path.join(__dirname, "styles.css"), "utf-8");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatINR(amount) {
  return "&#8377;" + Number(amount).toFixed(2);
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const TICKER_TEXT =
  "FRESH &middot; FAST &middot; FIERCE &middot; ORDER BEFORE THE BELL RINGS &middot; SKIP THE QUEUE, KEEP YOUR BREAK &middot; COUNTER PICKUP ONLY &middot; ";

function renderLayout(title, bodyHtml, orderCount = 0) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>${STYLES}</style>
</head>
<body>
  <header class="navbar">
    <div class="nav-inner">
      <a class="brand" href="/">
        <span class="brand-mark">${escapeHtml(APP_CONFIG.shortMark)}</span>
        <span class="brand-name">${escapeHtml(APP_CONFIG.name)}</span>
        <span class="brand-sub">${escapeHtml(APP_CONFIG.tagline)}</span>
      </a>
      <div class="nav-right">
        <a class="nav-link" href="/orders">All bills</a>
        <div class="nav-pill">
          <span class="live-dot"></span>
          <span>Kitchen open &middot; ${orderCount} bill${orderCount === 1 ? "" : "s"} generated</span>
        </div>
      </div>
    </div>
  </header>
  <div class="ticker" aria-hidden="true"><div class="ticker-track">${TICKER_TEXT}${TICKER_TEXT}</div></div>
  <main class="container">
    ${bodyHtml}
  </main>
</body>
</html>`;
}

module.exports = { escapeHtml, formatINR, formatDateTime, renderLayout };
