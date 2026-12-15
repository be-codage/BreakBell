const { APP_CONFIG } = require("../config/menu");
const { renderLayout, escapeHtml, formatINR, formatDateTime } = require("./layout");

function renderOrdersPage(orders) {
  const rows = [...orders]
    .reverse()
    .map(
      (o) => `
      <tr>
        <td><a href="/bill/${encodeURIComponent(o.orderId)}">${escapeHtml(o.orderId)}</a></td>
        <td>${escapeHtml(o.studentName)}</td>
        <td>${o.items.map((i) => `${escapeHtml(i.name)} &times; ${i.qty}`).join("<br />")}</td>
        <td class="mono">${formatINR(o.total)}</td>
        <td class="muted">${escapeHtml(formatDateTime(o.createdAt))}</td>
      </tr>`
    )
    .join("");

  const bodyHtml = `
    <div class="card">
      <div class="section-head">
        <h1 class="section-title" style="font-size:20px;">All bills</h1>
        <span class="section-hint">${orders.length} total</span>
      </div>
      ${
        orders.length
          ? `<div class="table-wrap"><table>
              <thead><tr><th>Bill</th><th>Student</th><th>Items</th><th>Total</th><th>Time</th></tr></thead>
              <tbody>${rows}</tbody></table></div>`
          : `<div class="empty">No bills yet. <a href="/" style="color:var(--accent);font-weight:600;">Place the first order</a>.</div>`
      }
    </div>`;

  return renderLayout(`All bills — ${APP_CONFIG.name}`, bodyHtml, orders.length);
}

function renderNotFoundPage(message = "That page doesn't exist.") {
  const bodyHtml = `
    <div class="receipt-wrap"><div class="card" style="text-align:center;">
      <div class="eyebrow">404</div>
      <h1 style="margin:0 0 8px;font-size:24px;">Nothing at this counter</h1>
      <p class="muted">${escapeHtml(message)}</p>
      <a href="/" class="btn-secondary">Back to the menu</a>
    </div></div>`;
  return renderLayout(`Not found — ${APP_CONFIG.name}`, bodyHtml, 0);
}

module.exports = { renderOrdersPage, renderNotFoundPage };
