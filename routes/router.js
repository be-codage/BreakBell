const querystring = require("querystring");
const { MAX_BODY_BYTES } = require("../config/menu");
const { readOrders, saveOrder, getOrderById } = require("../services/orderStorage");
const { buildOrder } = require("../services/billingService");
const { renderOrderPage } = require("../views/orderPage");
const { renderBillPage } = require("../views/billPage");
const { renderOrdersPage, renderNotFoundPage } = require("../views/ordersPage");

function sendHtml(res, status, html) {
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

function handleCreateBill(req, res) {
  let body = "";
  let size = 0;
  let tooLarge = false;

  req.on("data", (chunk) => {
    if (tooLarge) return;
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      tooLarge = true;
      res.writeHead(413, { "Content-Type": "text/plain; charset=utf-8", Connection: "close" });
      res.end("413 Request too large");
      req.destroy();
      return;
    }
    body += chunk.toString();
  });

  req.on("end", () => {
    if (tooLarge) return;
    const { order, error, values } = buildOrder(querystring.parse(body));

    if (error) {
      return sendHtml(res, 400, renderOrderPage(readOrders().length, error, values));
    }

    // Post/Redirect/Get: refreshing the bill page won't create a duplicate order
    const saved = saveOrder(order);
    res.writeHead(303, { Location: `/bill/${saved.orderId}` });
    res.end();
  });
}

function handleRequest(req, res) {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

    if (req.method === "GET" && path === "/") {
      return sendHtml(res, 200, renderOrderPage(readOrders().length));
    }

    if (req.method === "POST" && path === "/bill") {
      return handleCreateBill(req, res);
    }

    if (req.method === "GET" && path === "/orders") {
      return sendHtml(res, 200, renderOrdersPage(readOrders()));
    }

    const billMatch = path.match(/^\/bill\/(ORD-\d+)$/i);
    if (req.method === "GET" && billMatch) {
      const order = getOrderById(billMatch[1]);
      if (!order) return sendHtml(res, 404, renderNotFoundPage("We couldn't find that bill."));
      return sendHtml(res, 200, renderBillPage(order, readOrders().length));
    }

    if (req.method === "GET" && path === "/favicon.ico") {
      res.writeHead(204);
      return res.end();
    }

    return sendHtml(res, 404, renderNotFoundPage());
  } catch (err) {
    console.error(err);
    sendText(res, 500, "500 Something went wrong on the server.");
  }
}

module.exports = { handleRequest };
