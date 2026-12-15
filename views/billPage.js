const { APP_CONFIG, GST_RATE_PERCENT } = require("../config/menu");
const { renderLayout, escapeHtml, formatINR, formatDateTime } = require("./layout");

function renderBillPage(order, orderCount) {
  const itemRows = order.items
    .map(
      (item) => `
      <div class="summary-row">
        <span>${escapeHtml(item.name)} &times; ${item.qty} <span class="muted mono">@ &#8377;${item.price}</span></span>
        <span class="mono">${formatINR(item.lineTotal)}</span>
      </div>`
    )
    .join("");

  const bodyHtml = `
    <div class="receipt-wrap">
      <div class="card">
        <div class="status-banner">
          <span>&#10003; Order saved</span>
          <span class="mono">COUNTER PICKUP</span>
        </div>

        <div class="section-head" style="margin-bottom:4px;">
          <h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em;">Bill ${escapeHtml(order.orderId)}</h1>
          <span class="eyebrow" style="margin:0;">${escapeHtml(APP_CONFIG.name)}</span>
        </div>
        <div class="muted" style="font-size:14px;font-weight:500;">
          Student: <strong style="color:var(--ink);">${escapeHtml(order.studentName)}</strong><br />
          <span style="font-size:12px;">${escapeHtml(formatDateTime(order.createdAt))}</span>
        </div>

        <div class="tracker">
          <div class="track-step done">1. Billed</div>
          <div class="track-step">2. Preparing</div>
          <div class="track-step">3. Counter pickup</div>
        </div>

        <hr class="summary-divider" />
        ${itemRows}
        <hr class="summary-divider" />

        <div class="summary-row"><span>Subtotal</span><span class="mono">${formatINR(order.subtotal)}</span></div>
        <div class="summary-row"><span>GST ${GST_RATE_PERCENT}%</span><span class="mono">${formatINR(order.gst)}</span></div>
        <hr class="summary-divider" />
        <div class="summary-row summary-total"><span>Total</span><span class="mono">${formatINR(order.total)}</span></div>

        <a href="/" class="btn-secondary">New order</a>
        <a href="javascript:window.print()" class="btn-secondary">Print receipt</a>
      </div>
    </div>
  `;

  return renderLayout(`Bill ${order.orderId} — ${APP_CONFIG.name}`, bodyHtml, orderCount);
}

module.exports = { renderBillPage };
