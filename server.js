const http = require("http");
const { APP_CONFIG } = require("./config/menu");
const { handleRequest } = require("./routes/router");

const PORT = process.env.PORT || 3000;

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`${APP_CONFIG.name} canteen server running at http://localhost:${PORT}`);
});
