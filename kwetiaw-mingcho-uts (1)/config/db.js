const mysql = require("mysql");

// === Konfigurasi koneksi ke MySQL lokal ===
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "kwetiaw_mingcho",
  port: process.env.DB_PORT || 3306,
  multipleStatements: true, // opsional, berguna kalau kamu mau kirim banyak query sekaligus
});

// === Koneksi ke database ===
db.connect((err) => {
  if (err) {
    console.error("❌ Gagal konek ke MySQL lokal:", err.message);
  } else {
    console.log("✅ Terhubung ke MySQL lokal (pakai mysql)");
  }
});

// === Tangani koneksi terputus otomatis ===
db.on("error", (err) => {
  console.error("⚠️ Koneksi MySQL error:", err.code);
  if (err.code === "PROTOCOL_CONNECTION_LOST") {
    console.log("🔄 Mencoba konek ulang ke database...");
  }
});

module.exports = db;
