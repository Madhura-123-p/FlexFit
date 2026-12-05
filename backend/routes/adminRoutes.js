
const express = require("express");
const pool = require("../db");
const {
  authenticateToken,
  requireAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// PROTECT ALL ADMIN ROUTES
router.use(authenticateToken, requireAdmin);


// ==========================================
// 1. ADMIN DASHBOARD STATISTICS
// ==========================================

router.get("/stats", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS total_users,
        (SELECT COUNT(*) FROM exercises)::int AS total_exercises,
        (SELECT COUNT(*) FROM workout_plans)::int AS total_plans,
        (SELECT COUNT(*) FROM workout_logs)::int AS total_workouts,
        (SELECT COUNT(*) FROM user_workout_plans)::int AS total_enrollments
    `);

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Admin statistics error:", error.message);
    res.status(500).json({
      message: "Unable to load admin statistics."
    });
  }
});


// ==========================================
// 2. VIEW ALL USERS
// ==========================================

router.get("/users", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        full_name,
        email,
        role,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Fetch users error:", error.message);
    res.status(500).json({
      message: "Unable to load users."
    });
  }
});


// ==========================================
// 3. CHANGE USER ROLE
// ==========================================

router.put("/users/:id/role", async (req, res) => {
  const userId = Number(req.params.id);
  const { role } = req.body;

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({
      message: "Invalid user ID."
    });
  }

  if (!["admin", "user"].includes(role)) {
    return res.status(400).json({
      message: "Role must be admin or user."
    });
  }

  try {
    const target = await pool.query(
      "SELECT id, role FROM users WHERE id = $1",
      [userId]
    );

    if (target.rows.length === 0) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    if (
      target.rows[0].role === "admin" &&
      role === "user"
    ) {
      const admins = await pool.query(
        "SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin'"
      );

      if (admins.rows[0].count <= 1) {
        return res.status(400).json({
          message: "Cannot remove the last administrator."
        });
      }
    }

    const result = await pool.query(
      `UPDATE users
       SET role = $1
       WHERE id = $2
       RETURNING id, full_name, email, role, created_at`,
      [role, userId]
    );

    res.json({
      message: "User role updated successfully.",
      user: result.rows[0]
    });
  } catch (error) {
    console.error("Update user role error:", error.message);
    res.status(500).json({
      message: "Unable to update user role."
    });
  }
});


// ==========================================
// 4. DELETE USER ACCOUNT
// ==========================================

router.delete("/users/:id", async (req, res) => {
  const userId = Number(req.params.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({
      message: "Invalid user ID."
    });
  }

  if (userId === req.user.id) {
    return res.status(400).json({
      message: "You cannot delete your own admin account."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const target = await client.query(
      "SELECT id, role FROM users WHERE id = $1 FOR UPDATE",
      [userId]
    );

    if (target.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "User not found."
      });
    }

    if (target.rows[0].role === "admin") {
      const admins = await client.query(
        "SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin'"
      );

      if (admins.rows[0].count <= 1) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Cannot delete the last administrator."
        });
      }
    }

    await client.query(
      "DELETE FROM workout_logs WHERE user_id = $1",
      [userId]
    );

    await client.query(
      "DELETE FROM user_workout_plans WHERE user_id = $1",
      [userId]
    );

    await client.query(
      "UPDATE workout_plans SET user_id = NULL WHERE user_id = $1",
      [userId]
    );

    await client.query(
      "DELETE FROM users WHERE id = $1",
      [userId]
    );

    await client.query("COMMIT");

    res.json({
      message: "User account deleted successfully."
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Delete user error:", error.message);

    res.status(500).json({
      message: "Unable to delete user account."
    });
  } finally {
    client.release();
  }
});


// ==========================================
// 5. VIEW ALL EXERCISES
// ==========================================

router.get("/exercises", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM exercises ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Fetch exercises error:", error.message);
    res.status(500).json({
      message: "Unable to load exercises."
    });
  }
});


// ==========================================
// 6. ADD EXERCISE
// ==========================================

router.post("/exercises", async (req, res) => {
  const { name, category, difficulty, description } = req.body;

  if (
    !name?.trim() ||
    !category?.trim() ||
    !difficulty?.trim()
  ) {
    return res.status(400).json({
      message: "Name, category and difficulty are required."
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO exercises
       (name, category, difficulty, description)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        name.trim(),
        category.trim(),
        difficulty.trim(),
        description || ""
      ]
    );

    res.status(201).json({
      message: "Exercise added successfully.",
      exercise: result.rows[0]
    });
  } catch (error) {
    console.error("Add exercise error:", error.message);
    res.status(500).json({
      message: "Unable to add exercise."
    });
  }
});


// ==========================================
// 7. EDIT EXERCISE
// ==========================================

router.put("/exercises/:id", async (req, res) => {
  const exerciseId = Number(req.params.id);
  const { name, category, difficulty, description } = req.body;

  if (!Number.isInteger(exerciseId) || exerciseId <= 0) {
    return res.status(400).json({
      message: "Invalid exercise ID."
    });
  }

  if (
    !name?.trim() ||
    !category?.trim() ||
    !difficulty?.trim()
  ) {
    return res.status(400).json({
      message: "Name, category and difficulty are required."
    });
  }

  try {
    const result = await pool.query(
      `UPDATE exercises
       SET name = $1,
           category = $2,
           difficulty = $3,
           description = $4
       WHERE id = $5
       RETURNING *`,
      [
        name.trim(),
        category.trim(),
        difficulty.trim(),
        description || "",
        exerciseId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Exercise not found."
      });
    }

    res.json({
      message: "Exercise updated successfully.",
      exercise: result.rows[0]
    });
  } catch (error) {
    console.error("Edit exercise error:", error.message);
    res.status(500).json({
      message: "Unable to update exercise."
    });
  }
});


// ==========================================
// 8. DELETE EXERCISE
// ==========================================

router.delete("/exercises/:id", async (req, res) => {
  const exerciseId = Number(req.params.id);

  if (!Number.isInteger(exerciseId) || exerciseId <= 0) {
    return res.status(400).json({
      message: "Invalid exercise ID."
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM exercises WHERE id = $1 RETURNING id",
      [exerciseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Exercise not found."
      });
    }

    res.json({
      message: "Exercise deleted successfully."
    });
  } catch (error) {
    console.error("Delete exercise error:", error.message);
    res.status(500).json({
      message: "Unable to delete exercise."
    });
  }
});


// ==========================================
// 9. VIEW ALL WORKOUT PLANS
// ==========================================

router.get("/plans", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        wp.id,
        wp.user_id,
        wp.plan_name,
        wp.description,
        wp.duration_weeks,
        wp.created_at,
        COUNT(uwp.id)::int AS enrolled_users
      FROM workout_plans wp
      LEFT JOIN user_workout_plans uwp
        ON wp.id = uwp.plan_id
      GROUP BY wp.id
      ORDER BY wp.id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Fetch plans error:", error.message);
    res.status(500).json({
      message: "Unable to load workout plans."
    });
  }
});


// ==========================================
// 10. ADD WORKOUT PLAN
// ==========================================

router.post("/plans", async (req, res) => {
  const { plan_name, description, duration_weeks } = req.body;
  const duration = Number(duration_weeks);

  if (
    !plan_name?.trim() ||
    !Number.isInteger(duration) ||
    duration <= 0
  ) {
    return res.status(400).json({
      message: "Valid plan name and duration are required."
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO workout_plans
       (user_id, plan_name, description, duration_weeks)
       VALUES (NULL, $1, $2, $3)
       RETURNING *`,
      [plan_name.trim(), description || "", duration]
    );

    res.status(201).json({
      message: "Workout plan created successfully.",
      plan: result.rows[0]
    });
  } catch (error) {
    console.error("Add plan error:", error.message);
    res.status(500).json({
      message: "Unable to create workout plan."
    });
  }
});


// ==========================================
// 11. EDIT WORKOUT PLAN
// ==========================================

router.put("/plans/:id", async (req, res) => {
  const planId = Number(req.params.id);
  const { plan_name, description, duration_weeks } = req.body;
  const duration = Number(duration_weeks);

  if (!Number.isInteger(planId) || planId <= 0) {
    return res.status(400).json({
      message: "Invalid plan ID."
    });
  }

  if (
    !plan_name?.trim() ||
    !Number.isInteger(duration) ||
    duration <= 0
  ) {
    return res.status(400).json({
      message: "Valid plan name and duration are required."
    });
  }

  try {
    const result = await pool.query(
      `UPDATE workout_plans
       SET plan_name = $1,
           description = $2,
           duration_weeks = $3
       WHERE id = $4
       RETURNING *`,
      [plan_name.trim(), description || "", duration, planId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Workout plan not found."
      });
    }

    res.json({
      message: "Workout plan updated successfully.",
      plan: result.rows[0]
    });
  } catch (error) {
    console.error("Edit plan error:", error.message);
    res.status(500).json({
      message: "Unable to update workout plan."
    });
  }
});


// ==========================================
// 12. DELETE WORKOUT PLAN
// ==========================================

router.delete("/plans/:id", async (req, res) => {
  const planId = Number(req.params.id);

  if (!Number.isInteger(planId) || planId <= 0) {
    return res.status(400).json({
      message: "Invalid plan ID."
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM workout_plans WHERE id = $1 RETURNING id",
      [planId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Workout plan not found."
      });
    }

    res.json({
      message: "Workout plan deleted successfully."
    });
  } catch (error) {
    console.error("Delete plan error:", error.message);
    res.status(500).json({
      message: "Unable to delete workout plan."
    });
  }
});


module.exports = router;
