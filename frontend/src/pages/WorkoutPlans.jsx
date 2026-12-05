
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";

function WorkoutPlans() {
  const [plans, setPlans] = useState([]);
  const [joinedPlanIds, setJoinedPlanIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningPlanId, setJoiningPlanId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await API.get("/plans");
        setPlans(response.data);

        // Load the user's enrolled plans if logged in
        if (localStorage.getItem("flexfit_token")) {
          try {
            const enrolledResponse = await API.get("/plans/my/enrolled");

            setJoinedPlanIds(
              enrolledResponse.data.map((plan) => plan.id)
            );
          } catch (err) {
            console.error("Unable to load enrolled plans:", err);
          }
        }
      } catch (err) {
        console.error("Error fetching workout plans:", err);
        setError("Unable to load workout plans.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleJoinPlan = async (planId) => {
    // Check login
    const token = localStorage.getItem("flexfit_token");

    if (!token) {
      navigate("/login");
      return;
    }

    setJoiningPlanId(planId);
    setMessage("");
    setError("");

    try {
      const response = await API.post(`/plans/${planId}/join`);

      setJoinedPlanIds((previous) => [...previous, planId]);
      setMessage(response.data.message);

    } catch (err) {
      if (err.response?.status === 409) {
        setJoinedPlanIds((previous) =>
          previous.includes(planId) ? previous : [...previous, planId]
        );

        setMessage("You have already joined this workout plan.");
      } else {
        console.error("Error joining workout plan:", err);

        setError(
          err.response?.data?.message ||
          "Unable to join this workout plan. Please try again."
        );
      }
    } finally {
      setJoiningPlanId(null);
    }
  };

  return (
    <section className="plans-page">
      <div className="page-heading">
        <p className="tagline">FIND YOUR ROUTINE</p>
        <h1>WORKOUT PLANS</h1>
        <p>
          Choose a training plan that matches your experience
          and fitness goals.
        </p>
      </div>

      {message && (
        <p className="success-message">{message}</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {loading ? (
        <p className="status-message">Loading workout plans...</p>
      ) : error && plans.length === 0 ? (
        <p className="status-message">{error}</p>
      ) : plans.length === 0 ? (
        <p className="status-message">
          No workout plans are available yet.
        </p>
      ) : (
        <div className="plans-grid">
          {plans.map((plan) => {
            const isJoined = joinedPlanIds.includes(plan.id);

            return (
              <article className="plan-card" key={plan.id}>
                <p className="exercise-category">
                  {plan.difficulty || "ALL LEVELS"}
                </p>

                <h2>{plan.plan_name}</h2>

                <p className="plan-description">
                  {plan.description}
                </p>

                <p className="plan-duration">
                  <strong>Duration:</strong>{" "}
                  {plan.duration_weeks} weeks
                </p>

                <Link
                  to={`/plans/${plan.id}`}
                  className="details-link"
                >
                  VIEW PLAN DETAILS →
                </Link>

                <button
                  type="button"
                  className="form-button"
                  onClick={() => handleJoinPlan(plan.id)}
                  disabled={isJoined || joiningPlanId === plan.id}
                >
                  {isJoined
                    ? "ALREADY JOINED"
                    : joiningPlanId === plan.id
                    ? "JOINING..."
                    : "JOIN PLAN"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default WorkoutPlans;
