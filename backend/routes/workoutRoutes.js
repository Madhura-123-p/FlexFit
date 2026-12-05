const express = require("express");
const pool = require("../db");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// GET WORKOUT HISTORY
router.get("/", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         wl.id,
         wl.exercise_id,
         e.name AS exercise_name,
         e.category,
         wl.workout_date,
         wl.duration_minutes,
         wl.sets,
         wl.reps,
         wl.notes
       FROM workout_logs wl
       LEFT JOIN exercises e ON wl.exercise_id = e.id
       WHERE wl.user_id = $1
       ORDER BY wl.workout_date DESC, wl.id DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Workout history error:", error.message);
    res.status(500).json({
      message: "Unable to load workout history."
    });
  }
});

// SAVE WORKOUT
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      exercise_id,
      workout_date,
      duration_minutes,
      sets,
      reps,
      notes
    } = req.body;

    const exerciseId = Number(exercise_id);
    const duration = Number(duration_minutes);
    const numberOfSets = Number(sets);
    const numberOfReps = Number(reps);

    if (
      !Number.isInteger(exerciseId) || exerciseId <= 0 ||
      !workout_date ||
      !Number.isInteger(duration) || duration <= 0 ||
      !Number.isInteger(numberOfSets) || numberOfSets <= 0 ||
      !Number.isInteger(numberOfReps) || numberOfReps <= 0
    ) {
      return res.status(400).json({
        message: "Please enter valid workout details."
      });
    }

    const exerciseResult = await pool.query(
      "SELECT id FROM exercises WHERE id = $1",
      [exerciseId]
    );

    if (exerciseResult.rows.length === 0) {
      return res.status(404).json({
        message: "Selected exercise was not found."
      });
    }

    const result = await pool.query(
      `INSERT INTO workout_logs
       (user_id, exercise_id, workout_date, duration_minutes, sets, reps, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.user.id,
        exerciseId,
        workout_date,
        duration,
        numberOfSets,
        numberOfReps,
        notes ? String(notes).trim() : null
      ]
    );

    res.status(201).json({
      message: "Workout saved successfully!",
      workout: result.rows[0]
    });

  } catch (error) {
    console.error("Save workout error:", error.message);
    res.status(500).json({
      message: "Unable to save workout."
    });
  }
});

// EDIT WORKOUT
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const workoutId = Number(req.params.id);

    const {
      exercise_id,
      workout_date,
      duration_minutes,
      sets,
      reps,
      notes
    } = req.body;

    const exerciseId = Number(exercise_id);
    const duration = Number(duration_minutes);
    const numberOfSets = Number(sets);
    const numberOfReps = Number(reps);

    if (
      !Number.isInteger(workoutId) || workoutId <= 0 ||
      !Number.isInteger(exerciseId) || exerciseId <= 0 ||
      !workout_date ||
      !Number.isInteger(duration) || duration <= 0 ||
      !Number.isInteger(numberOfSets) || numberOfSets <= 0 ||
      !Number.isInteger(numberOfReps) || numberOfReps <= 0
    ) {
      return res.status(400).json({
        message: "Please enter valid workout details."
      });
    }

    const exerciseResult = await pool.query(
      "SELECT id FROM exercises WHERE id = $1",
      [exerciseId]
    );

    if (exerciseResult.rows.length === 0) {
      return res.status(404).json({
        message: "Selected exercise was not found."
      });
    }

    const result = await pool.query(
      `UPDATE workout_logs
       SET exercise_id = $1,
           workout_date = $2,
           duration_minutes = $3,
           sets = $4,
           reps = $5,
           notes = $6
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [
        exerciseId,
        workout_date,
        duration,
        numberOfSets,
        numberOfReps,
        notes ? String(notes).trim() : null,
        workoutId,
        req.user.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.json({
      message: "Workout updated successfully!",
      workout: result.rows[0]
    });

  } catch (error) {
    console.error("Update workout error:", error.message);
    res.status(500).json({
      message: "Unable to update workout."
    });
  }
});

// DELETE WORKOUT
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const workoutId = Number(req.params.id);

    if (!Number.isInteger(workoutId) || workoutId <= 0) {
      return res.status(400).json({
        message: "Invalid workout ID."
      });
    }

    const result = await pool.query(
      `DELETE FROM workout_logs
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [workoutId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.json({
      message: "Workout deleted successfully!"
    });

  } catch (error) {
    console.error("Delete workout error:", error.message);
    res.status(500).json({
      message: "Unable to delete workout."
    });
  }
});

module.exports = router;
