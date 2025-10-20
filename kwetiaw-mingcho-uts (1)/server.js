// === Setup dasar ===
require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");
const mysql = require("mysql"); // ✅ Gunakan MySQL biasa
const app = express();

// === Koneksi ke Database Lokal ===
const db = mysql.createConnection({
  host: "localhost",
  user: "root", // ubah jika user MySQL kamu berbeda
  password: "", // isi kalau MySQL kamu ada password
  database: "kwetiaw_mingcho",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Gagal konek ke database:", err);
  } else {
    console.log("✅ Terhubung ke database MySQL (lokal)");
  }
});

// === Middleware umum ===
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// === Session (untuk login admin) ===
app.use(
  session({
    secret: process.env.SESSION_SECRET || "rahasia",
    resave: false,
    saveUninitialized: false,
  })
);

// === Serve static file (CSS, JS, IMG) ===
app.use(express.static(path.join(__dirname, "public")));

// === ROUTING HALAMAN PUBLIC ===
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "public", "index.html"));
});

app.get("/menu.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "public", "menu.html"));
});

app.get("/order.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "public", "order.html"));
});

app.get("/about.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "public", "about.html"));
});

app.get("/contact.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "public", "contact.html"));
});

// === ROUTING HALAMAN ADMIN ===
app.get("/admin/login.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "login.html"));
});

app.get("/admin/main.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "main.html"));
});

app.get("/admin/master-menu.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "master-menu.html"));
});

app.get("/admin/orders-admin.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "orders-admin.html"));
});

app.get("/admin/report.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin", "report.html"));
});

// === HANDLE LOGIN ADMIN ===
app.post("/auth/login", (req, res) => {
  const { username, password } = req.body;

  const query = "SELECT * FROM user WHERE username = ? AND password = ?";
  db.query(query, [username, password], (err, results) => {
    if (err) {
      console.error("❌ Error query login:", err);
      return res
        .status(500)
        .json({ success: false, message: "Terjadi kesalahan server" });
    }

    if (results.length === 0) {
      return res
        .status(401)
        .json({ success: false, message: "Username atau password salah" });
    }

    const user = results[0];

    // Pastikan hanya admin yang bisa masuk
    if (user.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Akses ditolak. Bukan admin." });
    }

    // Simpan sesi admin
    req.session.admin = user.username;
    console.log(`✅ Admin '${user.username}' berhasil login`);
    res.json({ success: true, message: "Login berhasil" });
  });
});

// === ✅ API MENU (untuk order.html & halaman menu) ===
app.get("/api/menu", (req, res) => {
  const query = "SELECT * FROM menu ORDER BY id DESC";
  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Gagal ambil data menu:", err);
      res.status(500).json({ error: "Gagal ambil data menu" });
    } else {
      res.json(results);
    }
  });
});

// === ✅ API PESANAN ===

// Tambah pesanan baru (dari order.html)
app.post("/api/pesanan", (req, res) => {
  const { nama_pelanggan, id_menu, jumlah, total } = req.body;

  const query = `
    INSERT INTO pesanan (nama_pelanggan, id_menu, jumlah, total, status, tanggal_pesan)
    VALUES (?, ?, ?, ?, 'Menunggu', NOW())
  `;

  // urutan harus: nama_pelanggan, id_menu, jumlah, total
  db.query(query, [nama_pelanggan, id_menu, jumlah, total], (err, result) => {
    if (err) {
      console.error("❌ Gagal simpan pesanan:", err);
      return res.status(500).json({ error: "Gagal simpan pesanan" });
    }
    res.json({ success: true, message: "Pesanan berhasil dikirim!" });
  });
});

app.get("/api/pesanan", (req, res) => {
  const query = `
    SELECT 
      p.id AS id,
      p.nama_pelanggan AS nama_pelanggan,
      m.nama AS nama_menu,
      p.jumlah AS jumlah,
      p.total AS total,
      p.status AS status,
      p.tanggal_pesan AS tanggal_pesan
    FROM pesanan p
    JOIN menu m ON p.id_menu = m.id
    ORDER BY p.tanggal_pesan DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Gagal ambil pesanan:", err);
      res.status(500).json({ error: "Gagal ambil data pesanan" });
    } else {
      res.json(results);
    }
  });
});


// Update status pesanan
app.put("/api/pesanan/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const query = "UPDATE pesanan SET status = ? WHERE id = ?";
  db.query(query, [status, id], (err, result) => {
    if (err) {
      console.error("❌ Gagal update status:", err);
      res.status(500).json({ error: "Gagal update status" });
    } else {
      res.json({ message: "Status berhasil diperbarui" });
    }
  });
});

// Hapus pesanan
app.delete("/api/pesanan/:id", (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM pesanan WHERE id = ?";
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error("❌ Gagal hapus pesanan:", err);
      res.status(500).json({ error: "Gagal menghapus pesanan" });
    } else {
      res.json({ message: "Pesanan berhasil dihapus" });
    }
  });
});

// === ROUTES MENU ===
const menuRoutes = require("./routes/menuRoutes");
app.use("/menu", menuRoutes);

const orderRoutes = require("./routes/orderRoutes");
app.use("/api/pesanan", orderRoutes);



// === Jalankan server ===
const server = app.listen(process.env.PORT || 3000, () => {
  const port = server.address().port;
  console.log(`🚀 Server berjalan di http://localhost:${port}`);
});


