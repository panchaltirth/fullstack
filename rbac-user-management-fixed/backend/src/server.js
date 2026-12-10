require("dotenv").config();
const app = require("./app"),
  pool = require("./config/db");
(async () => {
  try {
    await pool.query("SELECT 1");
    const port = Number(process.env.PORT || 5000);
    app.listen(port, () =>
      console.log(`API listening on http://localhost:${port}`),
    );
  } catch (e) {
    console.error("Database connection failed:", e.message);
    process.exit(1);
  }
})();
