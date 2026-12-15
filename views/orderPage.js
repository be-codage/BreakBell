const { APP_CONFIG, MENU, GST_RATE_PERCENT, MAX_QTY_PER_ITEM } = require("../config/menu");
const { renderLayout, escapeHtml } = require("./layout");

function renderOrderPage(orderCount, errorMessage = "", values = {}) {
  const quantities = values.quantities || {};
  const studentName = values.studentName || "";

  const menuCardsHtml = MENU.map((item) => {
    const qty = item.available ? quantities[item.id] || 0 : 0;
    const off = item.available ? "" : "disabled";
    return `
      <div class="menu-card${item.available ? "" : " unavailable"}" id="card-${item.id}">
        <div>
          <div class="item-meta">
            <span class="item-cat">${escapeHtml(item.category)}</span>
            ${
              item.available
                ? `<span class="item-avail">&bull; Available today (${escapeHtml(item.prepTime)})</span>`
                : `<span class="item-avail off">&bull; Sold out</span>`
            }
          </div>
          <div class="item-name">${escapeHtml(item.name)}</div>
          <div class="item-price">&#8377;${item.price}.00 &middot; ${escapeHtml(item.tag)}</div>
        </div>
        <div class="stepper">
          <button type="button" class="step-btn" ${off} onclick="changeQty('${item.id}', -1)" aria-label="Decrease ${escapeHtml(item.name)}">&minus;</button>
          <input class="qty-input" type="number" id="qty-${item.id}" name="${item.id}"
            min="0" max="${MAX_QTY_PER_ITEM}" value="${qty}" ${off}
            data-name="${escapeHtml(item.name)}" data-price="${item.price}"
            aria-label="${escapeHtml(item.name)} quantity" oninput="updatePreview()" />
          <button type="button" class="step-btn" ${off} onclick="changeQty('${item.id}', 1)" aria-label="Increase ${escapeHtml(item.name)}">+</button>
        </div>
      </div>`;
  }).join("");

  const bodyHtml = `
    <section class="hero">
      <div>
        <span class="eyebrow">${escapeHtml(APP_CONFIG.campusLabel)}</span>
        <h1>Order before the bell. Keep your break.</h1>
        <p>Pick your items from today's canteen counter, generate your itemized GST bill, and collect at the counter without standing in line.</p>
      </div>
      <div class="break-stat">
        <div class="break-stat-num">${orderCount}</div>
        <div class="break-stat-label">Bills generated so far</div>
      </div>
    </section>

    <form action="/bill" method="POST" class="grid">
      <div class="card">
        <div class="section-head">
          <h2 class="section-title">On the counter</h2>
          <span class="section-hint">${MENU.filter((m) => m.available).length} items live</span>
        </div>

        ${errorMessage ? `<div class="error-banner" role="alert">${escapeHtml(errorMessage)}</div>` : ""}

        <div class="field-group">
          <label class="field-label" for="studentName">Student name</label>
          <input type="text" id="studentName" name="studentName" placeholder="e.g. Ravi Kumar"
            maxlength="60" value="${escapeHtml(studentName)}" required />
        </div>

        <div class="menu-list">${menuCardsHtml}</div>
      </div>

      <aside class="card summary-card">
        <div class="section-head">
          <h2 class="section-title">Order summary</h2>
          <span class="section-hint">Counter pickup</span>
        </div>
        <div id="liveItems"></div>
        <hr class="summary-divider" />
        <div class="summary-row"><span>Subtotal</span><span class="mono" id="previewSubtotal">&#8377;0.00</span></div>
        <div class="summary-row"><span>GST ${GST_RATE_PERCENT}%</span><span class="mono" id="previewGst">&#8377;0.00</span></div>
        <hr class="summary-divider" />
        <div class="summary-row summary-total"><span>Total</span><span class="mono" id="previewTotal">&#8377;0.00</span></div>
        <button type="submit" class="btn-primary">Generate bill</button>
      </aside>
    </form>

    <section class="steps-grid">
      <div class="step-box"><div class="step-num">01</div><div class="step-title">Enter student name</div><div class="step-desc">Attach your bill token to your name for counter callout.</div></div>
      <div class="step-box"><div class="step-num">02</div><div class="step-title">Build your tray</div><div class="step-desc">Select quantities from what is available at the canteen.</div></div>
      <div class="step-box"><div class="step-num">03</div><div class="step-title">Instant GST receipt</div><div class="step-desc">The server adds ${GST_RATE_PERCENT}% GST and saves your ORD token to orders.json.</div></div>
      <div class="step-box"><div class="step-num">04</div><div class="step-title">Collect at the bell</div><div class="step-desc">Show your Bill ID at the pickup window and enjoy your break.</div></div>
    </section>

    <script>
      var GST_RATE = ${GST_RATE_PERCENT} / 100;
      var MAX_QTY = ${MAX_QTY_PER_ITEM};

      function changeQty(id, delta) {
        var input = document.getElementById("qty-" + id);
        var current = parseInt(input.value, 10) || 0;
        input.value = Math.min(MAX_QTY, Math.max(0, current + delta));
        updatePreview();
      }

      function updatePreview() {
        var container = document.getElementById("liveItems");
        var subtotal = 0;
        container.textContent = "";

        document.querySelectorAll(".qty-input").forEach(function (inp) {
          var qty = Math.min(MAX_QTY, Math.max(0, parseInt(inp.value, 10) || 0));
          var card = inp.closest(".menu-card");
          if (qty > 0) {
            card.classList.add("active");
            var line = qty * parseFloat(inp.dataset.price);
            subtotal += line;
            var row = document.createElement("div");
            row.className = "summary-row";
            var left = document.createElement("span");
            left.textContent = inp.dataset.name + " \\u00d7 " + qty;
            var right = document.createElement("span");
            right.className = "mono";
            right.textContent = "\\u20b9" + line.toFixed(2);
            row.appendChild(left);
            row.appendChild(right);
            container.appendChild(row);
          } else {
            card.classList.remove("active");
          }
        });

        if (subtotal === 0) {
          container.innerHTML = '<div class="summary-row muted"><span>No items selected yet</span><span class="mono">&#8377;0.00</span></div>';
        }

        var gst = Math.round(subtotal * 100 * GST_RATE) / 100;
        document.getElementById("previewSubtotal").textContent = "\\u20b9" + subtotal.toFixed(2);
        document.getElementById("previewGst").textContent = "\\u20b9" + gst.toFixed(2);
        document.getElementById("previewTotal").textContent = "\\u20b9" + (subtotal + gst).toFixed(2);
      }

      updatePreview();
    </script>
  `;

  return renderLayout(`${APP_CONFIG.name} — Order before the bell`, bodyHtml, orderCount);
}

module.exports = { renderOrderPage };
