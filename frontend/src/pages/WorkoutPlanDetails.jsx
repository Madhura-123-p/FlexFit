
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api";
import exerciseImages from "../data/exerciseImages";

function WorkoutPlanDetails() {
  const { id } = useParams();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/plans/${id}`);
        setPlan(response.data);
      } catch (err) {
        console.error("Error fetching plan details:", err);
        setError("Unable to load this workout plan.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [id]);

  if (loading) {
    return (
      <section className="pd-state">
        <span className="pd-state-line" />
        <p>PREPARING YOUR TRAINING ROUTINE</p>
        <h2>Loading plan details...</h2>
      </section>
    );
  }

  if (error || !plan) {
    return (
      <section className="pd-state">
        <p className="pd-eyebrow">FLEXFIT ATHLETIC CLUB</p>
        <h2>{error || "Workout plan not found."}</h2>
        <Link to="/plans" className="pd-button pd-button-primary">
          Back to workout plans
        </Link>
      </section>
    );
  }

  const exercises = plan.exercises || [];

  return (
    <main className="pd-page">

      {/* TOP NAVIGATION */}
      <div className="pd-topbar">
        <Link to="/plans" className="pd-back-link">
          <span>←</span> ALL WORKOUT PLANS
        </Link>

        <span className="pd-club-label">
          FLEXFIT <span>·</span> HERITAGE ATHLETIC CLUB
        </span>
      </div>

      {/* PLAN INTRODUCTION */}
      <section className="pd-hero">
        <div className="pd-hero-content">
          <p className="pd-eyebrow">
            YOUR TRAINING ROUTINE
          </p>

          <h1>{plan.plan_name}</h1>

          <div className="pd-gold-rule" />

          <p className="pd-description">
            {plan.description ||
              "A structured training routine designed to help you build strength, consistency and progress."}
          </p>

          <div className="pd-meta">
            <div className="pd-meta-item">
              <span className="pd-meta-label">DIFFICULTY</span>
              <strong>{plan.difficulty || "All levels"}</strong>
            </div>

            <div className="pd-meta-divider" />

            <div className="pd-meta-item">
              <span className="pd-meta-label">DURATION</span>
              <strong>{plan.duration_weeks || "—"} Weeks</strong>
            </div>

            <div className="pd-meta-divider" />

            <div className="pd-meta-item">
              <span className="pd-meta-label">EXERCISES</span>
              <strong>{exercises.length}</strong>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="pd-button pd-button-primary"
          >
            GO TO MY DASHBOARD <span>→</span>
          </Link>
        </div>

        <div className="pd-hero-aside">
          <span className="pd-aside-number">01</span>
          <div className="pd-aside-line" />
          <p>DISCIPLINE</p>
          <p>CONSISTENCY</p>
          <p>PROGRESS</p>
        </div>
      </section>

      {/* WORKOUT SCHEDULE */}
      <section className="pd-schedule">
        <div className="pd-section-heading">
          <div>
            <p className="pd-eyebrow">THE TRAINING PROGRAMME</p>
            <h2>Your Workout Schedule</h2>
            <p className="pd-section-description">
              Explore the exercises included in your selected routine.
            </p>
          </div>

          <div className="pd-exercise-count">
            <strong>{String(exercises.length).padStart(2, "0")}</strong>
            <span>EXERCISES</span>
          </div>
        </div>

        {exercises.length === 0 ? (
          <div className="pd-empty">
            <span>✦</span>
            <h3>Your routine is being prepared.</h3>
            <p>Exercises have not been added to this plan yet.</p>
          </div>
        ) : (
          <div className="pd-exercise-grid">
            {exercises.map((exercise, index) => {
              const image = exerciseImages[exercise.name];

              return (
                <article
                  className="pd-exercise-card"
                  key={exercise.id || index}
                >
                  <div className="pd-exercise-image">
                    {image?.url && (
                      <img
                        src={image.url}
                        alt={image.alt || `${exercise.name} exercise`}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                          event.currentTarget.parentElement.classList.add(
                            "pd-image-fallback"
                          );
                        }}
                      />
                    )}

                    <span className="pd-image-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="pd-image-category">
                      {exercise.category || "TRAINING"}
                    </span>
                  </div>

                  <div className="pd-exercise-content">
                    <p className="pd-exercise-day">
                      {exercise.day || `WORKOUT ${index + 1}`}
                    </p>

                    <h3>{exercise.name}</h3>

                    <p className="pd-exercise-description">
                      {exercise.description ||
                        "A focused movement in your training programme."}
                    </p>

                    <div className="pd-exercise-stats">
                      <div>
                        <strong>{exercise.sets || 3}</strong>
                        <span>SETS</span>
                      </div>

                      <div>
                        <strong>{exercise.reps || "10"}</strong>
                        <span>REPS</span>
                      </div>
                    </div>

                    <Link
                      to={`/exercises/${exercise.id}`}
                      className="pd-exercise-link"
                    >
                      VIEW EXERCISE DETAILS <span>↗</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* CLOSING SECTION */}
      <section className="pd-footer">
        <div className="pd-footer-mark">F.</div>

        <div className="pd-footer-content">
          <p className="pd-eyebrow">THE FLEXFIT STANDARD</p>
          <h2>Consistency Builds Strength.</h2>
          <p>
            Every session counts. Follow your routine, record your
            workouts and keep moving forward.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="pd-button pd-button-light"
        >
          MY DASHBOARD <span>→</span>
        </Link>
      </section>

    </main>
  );
}

export default WorkoutPlanDetails;
