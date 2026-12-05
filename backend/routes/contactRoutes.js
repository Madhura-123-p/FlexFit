
const express = require("express");
const pool = require("../db");
const {
  authenticateToken,
  requireAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// PUBLIC: Submit a contact message
router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        message: "Please fill in all fields."
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanSubject ||
      !cleanMessage
    ) {
      return res.status(400).json({
        message: "All fields are required."
      });
    }

    if (cleanName.length > 100) {
      return res.status(400).json({
        message: "Name must be 100 characters or fewer."
      });
    }

    if (cleanEmail.length > 255) {
      return res.status(400).json({
        message: "Email address is too long."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    if (cleanSubject.length > 200) {
      return res.status(400).json({
        message: "Subject must be 200 characters or fewer."
      });
    }

    if (cleanMessage.length > 5000) {
      return res.status(400).json({
        message: "Message must be 5000 characters or fewer."
      });
    }

    const result = await pool.query(
      `INSERT INTO contact_messages
       (name, email, subject, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, subject, created_at`,
      [
        cleanName,
        cleanEmail,
        cleanSubject,
        cleanMessage
      ]
    );

    res.status(201).json({
      message: "Your message has been submitted successfully.",
      contactMessage: result.rows[0]
    });
  } catch (error) {
    console.error("Contact submission error:", error.message);

    res.status(500).json({
      message: "Unable to submit your message. Please try again."
    });
  }
});

// ADMIN-ONLY ROUTES
router.use(authenticateToken, requireAdmin);

// GET: All contact messages
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, subject, message, created_at
       FROM contact_messages
       ORDER BY created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Contact messages error:", error.message);

    res.status(500).json({
      message: "Unable to load contact messages."
    });
  }
});

// DELETE: A contact message
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        message: "Invalid message ID."
      });
    }

    const result = await pool.query(
      "DELETE FROM contact_messages WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Contact message not found."
      });
    }

    res.json({
      message: "Contact message deleted successfully."
    });
  } catch (error) {
    console.error("Contact deletion error:", error.message);

    res.status(500).json({
      message: "Unable to delete contact message."
    });
  }
});

module.exports = router;
