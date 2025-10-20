const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 🔹 Ambil semua pesanan (JOIN ke tabel menu)
router.get("/", (req, res) => {
  const sql = `
    SELECT 
      p.id,
      p.nama_pelanggan,
      p.no_hp,
      m.nama AS nama_menu,
      p.jumlah,
      p.catatan,
      p.total,
      p.status,
      p.tanggal_pesan
    FROM pesanan p
    JOIN menu m ON p.id_menu = m.id
    ORDER BY p.id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Gagal ambil data pesanan:", err);
      return res.status(500).json({ error: "Gagal ambil data pesanan" });
    }
    res.json(results);
  });
});

// 🔹 Tambah pesanan baru
router.post("/", (req, res) => {
  const { nama_pelanggan, no_hp, id_menu, jumlah, catatan } = req.body;

  // Validasi data
  if (!nama_pelanggan || !no_hp || !id_menu || !jumlah) {
    return res.status(400).json({ error: "Data pesanan tidak lengkap" });
  }

  // Ambil harga menu dari DB
  const sqlHarga = "SELECT harga FROM menu WHERE id = ?";
  db.query(sqlHarga, [id_menu], (err, results) => {
    if (err) {
      console.error("❌ Gagal ambil harga:", err);
      return res.status(500).json({ error: "Gagal ambil harga menu" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Menu tidak ditemukan" });
    }

    const harga = results[0].harga;
    const total = harga * jumlah;
    const status = "Baru";

    // Masukkan pesanan baru ke tabel pesanan
    const sql = `
      INSERT INTO pesanan 
        (nama_pelanggan, no_hp, id_menu, jumlah, catatan, total, status, tanggal_pesan)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    const params = [
      nama_pelanggan,
      no_hp,
      id_menu,
      jumlah,
      catatan || "",
      total,
      status,
    ];

    db.query(sql, params, (err2, result) => {
      if (err2) {
        console.error("❌ Gagal simpan pesanan:", err2);
        return res.status(500).json({ error: "Gagal simpan pesanan" });
      }

      res.json({
        success: true,
        message: "✅ Pesanan berhasil ditambahkan",
        id: result.insertId,
      });
    });
  });
});

// 🔹 Update status pesanan
router.put("/:id", (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  const sql = "UPDATE pesanan SET status = ? WHERE id = ?";
  db.query(sql, [status, id], (err) => {
    if (err) {
      console.error("❌ Gagal update status:", err);
      return res.status(500).json({ error: "Gagal update status" });
    }
    res.json({ message: "Status berhasil diperbarui" });
  });
});

// 🔹 Hapus pesanan
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM pesanan WHERE id = ?";
  db.query(sql, [id], (err) => {
    if (err) {
      console.error("❌ Gagal hapus pesanan:", err);
      return res.status(500).json({ error: "Gagal hapus pesanan" });
    }
    res.json({ message: "Pesanan berhasil dihapus" });
  });
});

module.exports = router;
