
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [activePlans, setActivePlans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingWorkout, setEditingWorkout] = useState(null);

  const [formData, setFormData] = useState({
    exercise_id: "",
    workout_date: new Date().toISOString().split("T")[0],
    duration_minutes: "",
    sets: "",
    reps: "",
    notes: ""
  });

  async function fetchDashboard() {
    try {
      const [dashboardResponse, workoutResponse] = await Promise.all([
        API.get("/dashboard"),
        API.get("/workouts")
      ]);

      setDashboard(dashboardResponse.data);
      setWorkouts(workoutResponse.data);
      setActivePlans(dashboardResponse.data.activePlans || []);
      setError("");
    } catch (err) {
      console.error("Error fetching dashboard:", err);
      setError("Unable to refresh your dashboard information.");
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        const [
          exerciseResponse,
          dashboardResponse,
          workoutResponse
        ] = await Promise.all([
          API.get("/exercises"),
          API.get("/dashboard"),
          API.get("/workouts")
        ]);

        setExercises(exerciseResponse.data);
        setDashboard(dashboardResponse.data);
        setWorkouts(workoutResponse.data);
        setActivePlans(dashboardResponse.data.activePlans || []);
      } catch (err) {
        console.error("Error loading dashboard:", err);
        setError(
          "Unable to load your dashboard. Please sign in and try again."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  function resetForm() {
    setFormData({
      exercise_id: "",
      workout_date: new Date().toISOString().split("T")[0],
      duration_minutes: "",
      sets: "",
      reps: "",
      notes: ""
    });

    setEditingWorkout(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const workoutData = {
        ...formData,
        exercise_id: Number(formData.exercise_id),
        duration_minutes: Number(formData.duration_minutes),
        sets: Number(formData.sets),
        reps: Number(formData.reps)
      };

      if (editingWorkout) {
        await API.put(
          `/workouts/${editingWorkout.id}`,
          workoutData
        );

        setMessage("Workout updated successfully!");
      } else {
        await API.post("/workouts", workoutData);

        setMessage("Workout recorded successfully!");
      }

      resetForm();
      await fetchDashboard();
    } catch (err) {
      console.error("Error saving workout:", err);
      setError(
        err.response?.data?.message ||
        "Unable to save workout. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(workout) {
    setEditingWorkout(workout);
    setMessage("");
    setError("");

    setFormData({
      exercise_id: String(workout.exercise_id),
      workout_date: new Date(workout.workout_date)
        .toISOString()
        .split("T")[0],
      duration_minutes: String(workout.duration_minutes),
      sets: String(workout.sets),
      reps: String(workout.reps),
      notes: workout.notes || ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function handleDelete(workoutId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this workout?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await API.delete(`/workouts/${workoutId}`);

      setMessage("Workout deleted successfully!");

      if (editingWorkout?.id === workoutId) {
        resetForm();
      }

      await fetchDashboard();
    } catch (err) {
      console.error("Error deleting workout:", err);
      setError(
        err.response?.data?.message ||
        "Unable to delete workout. Please try again."
      );
    }
  }

  if (loading) {
    return (
      <section className="dashboard-page">
        <div className="dashboard-loading">
          <p className="tagline">FLEXFIT MEMBERSHIP</p>
          <h2>Preparing your dashboard...</h2>
        </div>
      </section>
    );
  }

  if (!dashboard) {
    return (
      <section className="dashboard-page">
        <div className="dashboard-empty-state">
          <p className="tagline">YOUR FITNESS JOURNEY</p>
          <h1>MY DASHBOARD</h1>
          <p>
            {error || "Dashboard information is unavailable."}
          </p>
        </div>
      </section>
    );
  }

  const stats = dashboard.stats || {};

  return (
    <section className="dashboard-page">

      {/* WELCOME HEADER */}
      <header className="member-dashboard-header">
        <div className="member-dashboard-header-content">
          <p className="tagline">FLEXFIT MEMBER AREA</p>

          <h1>Your Fitness Journey</h1>

          <p>
            Progress is built one session at a time.
            Keep track of your training, stay consistent
            and make every workout count.
          </p>

          <div className="member-header-actions">
            <a href="#record-workout" className="member-primary-link">
              RECORD A WORKOUT <span>↗</span>
            </a>

            <a href="#workout-history" className="member-secondary-link">
              VIEW YOUR HISTORY
            </a>
          </div>
        </div>

        <div className="member-header-mark">
          <span>F</span>
          <p>DISCIPLINE</p>
          <p>CONSISTENCY</p>
          <p>PROGRESS</p>
        </div>
      </header>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="member-alert member-alert-error">
          {error}
        </div>
      )}

      {message && (
        <div className="member-alert member-alert-success">
          {message}
        </div>
      )}

      {/* STATISTICS */}
      <section className="member-dashboard-section">
        <div className="member-section-heading">
          <div>
            <p className="tagline">YOUR PERFORMANCE</p>
            <h2>At a Glance</h2>
            <p>A snapshot of your training activity.</p>
          </div>
        </div>

        <div className="member-stats-grid">
          <article className="member-stat-card">
            <div className="member-stat-top">
              <span className="member-stat-number">01</span>
              <span className="member-stat-symbol">↗</span>
            </div>
            <p className="member-stat-label">TOTAL WORKOUTS</p>
            <h3>{stats.total_workouts ?? 0}</h3>
            <span className="member-stat-footnote">
              Sessions recorded
            </span>
          </article>

          <article className="member-stat-card">
            <div className="member-stat-top">
              <span className="member-stat-number">02</span>
              <span className="member-stat-symbol">◷</span>
            </div>
            <p className="member-stat-label">TIME SPENT</p>
            <h3>{stats.total_minutes ?? 0}</h3>
            <span className="member-stat-footnote">
              Total training minutes
            </span>
          </article>

          <article className="member-stat-card">
            <div className="member-stat-top">
              <span className="member-stat-number">03</span>
              <span className="member-stat-symbol">✦</span>
            </div>
            <p className="member-stat-label">ACTIVE PLANS</p>
            <h3>{stats.active_plans ?? activePlans.length}</h3>
            <span className="member-stat-footnote">
              Training programmes joined
            </span>
          </article>
        </div>
      </section>

      {/* ACTIVE PLANS */}
      <section className="member-dashboard-section">
        <div className="member-section-heading">
          <div>
            <p className="tagline">YOUR TRAINING JOURNEY</p>
            <h2>My Active Plans</h2>
            <p>
              The programmes you have chosen to work towards your goals.
            </p>
          </div>

          <Link to="/plans" className="member-text-link">
            EXPLORE PLANS →
          </Link>
        </div>

        {activePlans.length === 0 ? (
          <div className="member-empty-card">
            <span className="member-empty-icon">✦</span>
            <h3>Your next chapter starts here.</h3>
            <p>
              You haven't joined a workout plan yet.
              Explore the available programmes and choose
              one that suits your fitness journey.
            </p>
            <Link to="/plans" className="member-card-button">
              EXPLORE WORKOUT PLANS
            </Link>
          </div>
        ) : (
          <div className="member-plans-grid">
            {activePlans.map((plan, index) => (
              <article className="member-plan-card" key={plan.id}>
                <div className="member-plan-card-top">
                  <span className="member-plan-index">
                    PROGRAMME {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="member-plan-duration">
                    {plan.duration_weeks} WEEKS
                  </span>
                </div>

                <div className="member-plan-card-body">
                  <h3>{plan.plan_name}</h3>

                  <p>
                    {plan.description ||
                      "A structured programme to support your training journey."}
                  </p>
                </div>

                <Link
                  to={`/plans/${plan.id}`}
                  className="member-plan-link"
                >
                  VIEW PLAN DETAILS <span>↗</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* WORKOUT FORM */}
      <section
        className="member-dashboard-section member-workout-section"
        id="record-workout"
      >
        <div className="member-section-heading">
          <div>
            <p className="tagline">
              {editingWorkout ? "REFINE YOUR RECORD" : "STAY CONSISTENT"}
            </p>

            <h2>
              {editingWorkout ? "Update Your Workout" : "Record a Workout"}
            </h2>

            <p>
              Log your training session and keep your progress organised.
            </p>
          </div>
        </div>

        <div className="member-workout-form-layout">
          <div className="member-form-intro">
            <span className="member-form-decoration">F</span>
            <p className="tagline">THE TRAINING JOURNAL</p>
            <h3>Every session counts.</h3>
            <p>
              Record the details of your workout. Your history
              will help you keep track of your consistency over time.
            </p>
          </div>

          <form
            className="member-workout-form"
            onSubmit={handleSubmit}
          >
            <div className="member-form-grid">
              <div className="member-form-field member-field-full">
                <label htmlFor="exercise_id">Exercise</label>
                <select
                  id="exercise_id"
                  name="exercise_id"
                  value={formData.exercise_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select an exercise</option>

                  {exercises.map((exercise) => (
                    <option key={exercise.id} value={exercise.id}>
                      {exercise.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="member-form-field">
                <label htmlFor="workout_date">Workout Date</label>
                <input
                  id="workout_date"
                  type="date"
                  name="workout_date"
                  value={formData.workout_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="member-form-field">
                <label htmlFor="duration_minutes">
                  Duration (Minutes)
                </label>
                <input
                  id="duration_minutes"
                  type="number"
                  name="duration_minutes"
                  min="1"
                  placeholder="e.g. 45"
                  value={formData.duration_minutes}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="member-form-field">
                <label htmlFor="sets">Sets</label>
                <input
                  id="sets"
                  type="number"
                  name="sets"
                  min="1"
                  placeholder="e.g. 3"
                  value={formData.sets}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="member-form-field">
                <label htmlFor="reps">Repetitions</label>
                <input
                  id="reps"
                  type="number"
                  name="reps"
                  min="1"
                  placeholder="e.g. 12"
                  value={formData.reps}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="member-form-field member-field-full">
                <label htmlFor="notes">Workout Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Add notes about your session..."
                  rows="4"
                />
              </div>
            </div>

            <div className="member-form-actions">
              <button
                type="submit"
                className="member-card-button"
                disabled={saving}
              >
                {saving
                  ? "SAVING..."
                  : editingWorkout
                    ? "UPDATE WORKOUT"
                    : "SAVE WORKOUT"}
              </button>

              {editingWorkout && (
                <button
                  type="button"
                  className="member-cancel-button"
                  onClick={resetForm}
                >
                  CANCEL EDIT
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* WORKOUT HISTORY */}
      <section
        className="member-dashboard-section"
        id="workout-history"
      >
        <div className="member-section-heading">
          <div>
            <p className="tagline">YOUR ACTIVITY JOURNAL</p>
            <h2>Workout History</h2>
            <p>
              Review your previous sessions and keep moving forward.
            </p>
          </div>

          <span className="member-history-count">
            {workouts.length} SESSIONS
          </span>
        </div>

        {workouts.length === 0 ? (
          <div className="member-empty-card">
            <span className="member-empty-icon">◷</span>
            <h3>Your training journal is waiting.</h3>
            <p>
              Your recorded workouts will appear here.
              Complete your first session to get started.
            </p>
            <a href="#record-workout" className="member-card-button">
              RECORD YOUR FIRST WORKOUT
            </a>
          </div>
        ) : (
          <div className="member-history-list">
            {workouts.map((workout, index) => (
              <article className="member-history-card" key={workout.id}>
                <div className="member-history-index">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="member-history-main">
                  <div className="member-history-title">
                    <h3>{workout.exercise_name || "Exercise"}</h3>
                    <span>
                      {workout.category || "General"}
                    </span>
                  </div>

                  <p className="member-history-date">
                    {new Date(
                      workout.workout_date
                    ).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>

                  {workout.notes && (
                    <p className="member-history-notes">
                      {workout.notes}
                    </p>
                  )}
                </div>

                <div className="member-history-metrics">
                  <div>
                    <strong>{workout.duration_minutes}</strong>
                    <span>MINUTES</span>
                  </div>

                  <div>
                    <strong>{workout.sets}</strong>
                    <span>SETS</span>
                  </div>

                  <div>
                    <strong>{workout.reps}</strong>
                    <span>REPS</span>
                  </div>
                </div>

                <div className="member-history-actions">
                  <button
                    type="button"
                    className="member-edit-button"
                    onClick={() => handleEdit(workout)}
                  >
                    EDIT
                  </button>

                  <button
                    type="button"
                    className="member-delete-button"
                    onClick={() => handleDelete(workout.id)}
                  >
                    DELETE
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </section>
  );
}

export default Dashboard;
