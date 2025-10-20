const express = require("express");
const router = express.Router();
const db = require("../config/db");

// === Endpoint untuk ambil semua menu ===
router.get("/list", (req, res) => {
  const query = `
    SELECT 
      id,
      nama AS name,
      deskripsi AS description,
      harga AS price,
      kategori AS category,
      gambar AS image_url
    FROM menu
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Gagal ambil data menu:", err);
      return res.status(500).json({ error: "Gagal ambil data menu" });
    }

    // Jika gambar null, kasih default image
    const menuList = results.map((item) => ({
      ...item,
      image_url: item.image_url || "/img/default.jpg",
    }));

    res.json(menuList);
  });
});

module.exports = router;
