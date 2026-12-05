
const express = require("express");
const pool = require("../db");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL WORKOUT PLANS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM workout_plans
      ORDER BY id ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Workout plans error:", error.message);

    res.status(500).json({
      message: "Unable to load workout plans."
    });
  }
});

// GET ONE WORKOUT PLAN
router.get("/:id", async (req, res) => {
  try {
    const planId = Number(req.params.id);

    if (!Number.isInteger(planId) || planId <= 0) {
      return res.status(400).json({
        message: "Invalid workout plan ID."
      });
    }

    const planResult = await pool.query(
      "SELECT * FROM workout_plans WHERE id = $1",
      [planId]
    );

    if (planResult.rows.length === 0) {
      return res.status(404).json({
        message: "Workout plan not found."
      });
    }

    const plan = planResult.rows[0];

    const exercisesResult = await pool.query(
      `SELECT
         id,
         name,
         category,
         difficulty,
         description
       FROM exercises
       ORDER BY id ASC
       LIMIT 5`
    );

    const exercises = exercisesResult.rows.map((exercise, index) => ({
      ...exercise,
      day: index + 1,
      sets: 3,
      reps: 12
    }));

    res.json({
      ...plan,
      exercises
    });

  } catch (error) {
    console.error("Workout plan details error:", error.message);

    res.status(500).json({
      message: "Unable to load workout plan details."
    });
  }
});

// JOIN A WORKOUT PLAN
router.post("/:id/join", authenticateToken, async (req, res) => {
  try {
    const planId = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isInteger(planId) || planId <= 0) {
      return res.status(400).json({
        message: "Invalid workout plan ID."
      });
    }

    const plan = await pool.query(
      "SELECT id FROM workout_plans WHERE id = $1",
      [planId]
    );

    if (plan.rows.length === 0) {
      return res.status(404).json({
        message: "Workout plan not found."
      });
    }

    const result = await pool.query(
      `INSERT INTO user_workout_plans (user_id, plan_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, plan_id) DO NOTHING
       RETURNING *`,
      [userId, planId]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        message: "You have already joined this workout plan."
      });
    }

    res.status(201).json({
      message: "Successfully joined the workout plan!",
      enrollment: result.rows[0]
    });

  } catch (error) {
    console.error("Join workout plan error:", error.message);

    res.status(500).json({
      message: "Unable to join workout plan."
    });
  }
});

// GET WORKOUT PLANS JOINED BY LOGGED-IN USER
router.get("/my/enrolled", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         wp.*,
         uwp.joined_at,
         uwp.id AS enrollment_id
       FROM user_workout_plans uwp
       JOIN workout_plans wp ON uwp.plan_id = wp.id
       WHERE uwp.user_id = $1
       ORDER BY uwp.joined_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);

  } catch (error) {
    console.error("Enrolled workout plans error:", error.message);

    res.status(500).json({
      message: "Unable to load your enrolled workout plans."
    });
  }
});

module.exports = router;
