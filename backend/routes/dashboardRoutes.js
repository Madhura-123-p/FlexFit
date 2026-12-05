
const express = require("express");
const pool = require("../db");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// GET USER DASHBOARD
router.get("/", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // WORKOUT STATISTICS
    const statsResult = await pool.query(
      `SELECT
         COUNT(*)::int AS total_workouts,
         COALESCE(SUM(duration_minutes), 0)::int AS total_minutes
       FROM workout_logs
       WHERE user_id = $1`,
      [userId]
    );

    // COUNT ENROLLED WORKOUT PLANS
    const plansResult = await pool.query(
      `SELECT COUNT(*)::int AS active_plans
       FROM user_workout_plans
       WHERE user_id = $1`,
      [userId]
    );

    // GET ENROLLED WORKOUT PLANS
    const activePlansResult = await pool.query(
      `SELECT
         wp.id,
         wp.plan_name,
         wp.description,
         wp.duration_weeks,
         uwp.joined_at
       FROM user_workout_plans uwp
       JOIN workout_plans wp ON uwp.plan_id = wp.id
       WHERE uwp.user_id = $1
       ORDER BY uwp.joined_at DESC`,
      [userId]
    );

    // GET RECENT WORKOUTS
    const recentResult = await pool.query(
      `SELECT
         wl.id,
         wl.workout_date,
         wl.duration_minutes,
         wl.sets,
         wl.reps,
         wl.notes,
         e.name AS exercise_name
       FROM workout_logs wl
       LEFT JOIN exercises e ON wl.exercise_id = e.id
       WHERE wl.user_id = $1
       ORDER BY wl.workout_date DESC, wl.id DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      stats: {
        ...statsResult.rows[0],
        active_plans: plansResult.rows[0].active_plans
      },
      activePlans: activePlansResult.rows,
      recentWorkouts: recentResult.rows
    });

  } catch (error) {
    console.error("Dashboard error:", error.message);

    res.status(500).json({
      message: "Unable to load dashboard."
    });
  }
});

module.exports = router;
