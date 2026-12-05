
const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all exercises
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM exercises ORDER BY id ASC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching exercises:", error.message);
    res.status(500).json({
      message: "Failed to fetch exercises"
    });
  }
});

// Get exercises by category
router.get("/category/:category", async (req, res) => {
  try {
    const { category } = req.params;

    const result = await pool.query(
      "SELECT * FROM exercises WHERE LOWER(category) = LOWER($1) ORDER BY id ASC",
      [category]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching exercises by category:", error.message);
    res.status(500).json({
      message: "Failed to fetch exercises by category"
    });
  }
});

module.exports = router;
