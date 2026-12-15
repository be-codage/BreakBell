const express = require("express");
const path = require("path");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", appointmentRoutes);

// Unknown API paths return JSON, not an HTML error page
app.use("/api", (req, res) => {
  res.status(404).json({ statusLabel: "404 Not found", title: "Not found", message: `No route for ${req.method} ${req.originalUrl}` });
});

// Malformed JSON, oversized bodies and unexpected errors all get clean JSON responses
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ statusLabel: "400 Bad request", title: "Invalid JSON", message: "Request body is not valid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ statusLabel: "413 Payload too large", title: "Request too large", message: "Request body must be under 10 KB." });
  }
  console.error(err);
  res.status(500).json({ statusLabel: "500 Server error", title: "Something went wrong", message: "Please try again." });
});

module.exports = app;
