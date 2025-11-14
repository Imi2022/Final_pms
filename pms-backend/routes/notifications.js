const express = require("express");
const router = express.Router();

// Example route (you can replace this with your real logic)
router.get("/", (req, res) => {
  res.json({ message: "Notifications route working!" });
});

module.exports = router;
