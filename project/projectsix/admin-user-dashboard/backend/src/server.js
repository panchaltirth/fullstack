require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const gracefulShutdown = async (signal) => {
  console.log(`${signal} received`);

  server.close(async () => {
    try {
      await pool.end();

      console.log("HTTP server closed");
      console.log("MySQL pool closed");

      process.exit(0);
    } catch (error) {
      console.error("Error during shutdown:", error);

      process.exit(1);
    }
  });
};

process.on("SIGINT", () => {
  gracefulShutdown("SIGINT");
});

process.on("SIGTERM", () => {
  gracefulShutdown("SIGTERM");
});
