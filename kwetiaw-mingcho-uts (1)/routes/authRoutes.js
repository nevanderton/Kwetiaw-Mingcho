const express = require("express");
const router = express.Router();
const db = require("../config/db");

// LOGIN ADMIN
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM admins WHERE username = ? AND password = ?",
    [username, password],
    (err, results) => {
      if (err) {
        console.error("Error saat login:", err);
        return res.status(500).send("Terjadi kesalahan server");
      }

      if (results.length > 0) {
        // Simpan sesi login
        req.session.admin = {
          id: results[0].id,
          username: results[0].username,
        };
        res.redirect("/admin/main.html"); // setelah login sukses
      } else {
        res.send(`
          <script>
            alert('Username atau password salah');
            window.location.href = '/admin/login.html';
          </script>
        `);
      }
    }
  );
});

// LOGOUT ADMIN
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/admin/login.html");
  });
});

module.exports = router;
