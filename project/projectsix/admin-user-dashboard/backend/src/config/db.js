const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function testDatabaseConnection() {
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.query("SELECT 1 AS connected");

    console.log("MySQL connected:", rows[0]);
  } finally {
    connection.release();
  }
}

testDatabaseConnection().catch((error) => {
  console.error("MySQL connection failed:", error.message);
});

module.exports = pool;
