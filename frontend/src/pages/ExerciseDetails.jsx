
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api";

const exerciseGuides = {
  "Push-ups": {
    introduction: "A bodyweight exercise that develops upper-body strength.",
    instructions: [
      "Start in a plank position with your hands slightly wider than your shoulders.",
      "Keep your body straight and engage your core.",
      "Lower your chest towards the floor by bending your elbows.",
      "Push through your hands to return to the starting position."
    ],
    benefits: [
      "Strengthens the chest, shoulders and triceps.",
      "Improves core stability.",
      "Requires no gym equipment."
    ],
    recommendation: "Start with 2 sets of 8–10 repetitions."
  },
  "Squats": {
    introduction: "A fundamental lower-body exercise that builds leg strength.",
    instructions: [
      "Stand with your feet approximately shoulder-width apart.",
      "Keep your chest lifted and your back neutral.",
      "Bend your knees and hips as if sitting on a chair.",
      "Push through your feet to return to standing."
    ],
    benefits: [
      "Strengthens quadriceps and glutes.",
      "Develops lower-body stability.",
      "Supports everyday movement."
    ],
    recommendation: "Start with 2 sets of 10–12 repetitions."
  },
  "Plank": {
    introduction: "An isometric exercise that develops core stability.",
    instructions: [
      "Place your forearms on the floor.",
      "Extend your legs behind you and balance on your toes.",
      "Keep your body in a straight line.",
      "Engage your abdomen and hold the position."
    ],
    benefits: [
      "Improves core strength.",
      "Develops body stability.",
      "Encourages better posture."
    ],
    recommendation: "Start with 2 holds of 15–30 seconds."
  },
  "Pull-ups": {
    introduction: "An upper-body pulling exercise using a pull-up bar.",
    instructions: [
      "Hold the bar with an overhand grip.",
      "Begin from a controlled hanging position.",
      "Pull your body upwards until your chin reaches bar height.",
      "Lower yourself slowly to the starting position."
    ],
    benefits: [
      "Strengthens the back and biceps.",
      "Develops grip strength.",
      "Improves upper-body pulling ability."
    ],
    recommendation: "Start with assisted repetitions if needed."
  },
  "Lunges": {
    introduction: "A single-leg movement that improves lower-body strength and balance.",
    instructions: [
      "Stand upright with your feet hip-width apart.",
      "Step forward with one leg.",
      "Bend both knees while keeping your torso upright.",
      "Push through the front foot to return to standing.",
      "Repeat with the opposite leg."
    ],
    benefits: [
      "Strengthens the legs and glutes.",
      "Improves balance and coordination.",
      "Develops single-leg stability."
    ],
    recommendation: "Start with 2 sets of 8 repetitions per leg."
  },
  "Burpees": {
    introduction: "A full-body movement combining a squat, plank and jump.",
    instructions: [
      "Start standing with your feet shoulder-width apart.",
      "Lower into a squat and place your hands on the floor.",
      "Step or jump your feet back into a plank position.",
      "Return your feet towards your hands.",
      "Stand up and perform a controlled jump if comfortable."
    ],
    benefits: [
      "Engages multiple muscle groups.",
      "Challenges cardiovascular endurance.",
      "Combines strength and conditioning."
    ],
    recommendation: "Start with 2 sets of 5 controlled repetitions."
  },
  "Dumbbell Shoulder Press": {
    introduction: "A resistance exercise that develops shoulder strength.",
    instructions: [
      "Sit or stand with a dumbbell in each hand.",
      "Position the weights near shoulder height.",
      "Keep your core engaged and your back neutral.",
      "Press the weights overhead without locking your elbows forcefully.",
      "Lower the weights slowly to shoulder height."
    ],
    benefits: [
      "Strengthens the shoulder muscles.",
      "Engages the triceps.",
      "Develops overhead pressing strength."
    ],
    recommendation: "Start with 2 sets of 8–10 repetitions using a comfortable weight."
  },
  "Bicep Curls": {
    introduction: "An isolation exercise that targets the biceps.",
    instructions: [
      "Stand upright holding a dumbbell in each hand.",
      "Keep your elbows close to your sides.",
      "Curl the weights towards your shoulders.",
      "Lower the weights slowly and with control."
    ],
    benefits: [
      "Strengthens the biceps.",
      "Develops arm strength.",
      "Improves controlled lifting ability."
    ],
    recommendation: "Start with 2 sets of 10–12 repetitions."
  }
};

function ExerciseDetails() {
  const { id } = useParams();

  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchExercise = async () => {
      try {
        const response = await API.get("/exercises");

        const selectedExercise = response.data.find(
          (item) => String(item.id) === String(id)
        );

        if (!selectedExercise) {
          setError("Exercise not found.");
        } else {
          setExercise(selectedExercise);
        }
      } catch (err) {
        console.error("Error fetching exercise:", err);
        setError("Unable to load exercise details.");
      } finally {
        setLoading(false);
      }
    };

    fetchExercise();
  }, [id]);

  if (loading) {
    return <p className="status-message">Loading exercise details...</p>;
  }

  if (error || !exercise) {
    return (
      <section className="details-page">
        <h2>{error || "Exercise not found."}</h2>
        <Link to="/exercises" className="outline-button">
          BACK TO EXERCISES
        </Link>
      </section>
    );
  }

  const guide = exerciseGuides[exercise.name] || {
    introduction: exercise.description,
    instructions: [
      "Begin in a comfortable and stable starting position.",
      "Perform the movement slowly with controlled technique.",
      "Maintain proper posture throughout the exercise.",
      "Return to the starting position and repeat."
    ],
    benefits: [
      "Supports strength development.",
      "Helps improve movement control.",
      "Contributes to a consistent fitness routine."
    ],
    recommendation: "Choose a comfortable number of repetitions and maintain proper form."
  };

  return (
    <section className="details-page">
      <Link to="/exercises" className="back-link">
        ← BACK TO EXERCISES
      </Link>

      <div className="details-header">
        <p className="tagline">{exercise.category}</p>
        <h1>{exercise.name}</h1>

        <span className="difficulty-label">
          {exercise.difficulty}
        </span>

        <p className="details-introduction">
          {guide.introduction}
        </p>

        <p className="details-description">
          {exercise.description}
        </p>
      </div>

      <div className="details-grid">
        <div className="details-card">
          <p className="tagline">STEP BY STEP</p>
          <h2>HOW TO PERFORM</h2>

          <ol className="instruction-list">
            {guide.instructions.map((instruction, index) => (
              <li key={index}>{instruction}</li>
            ))}
          </ol>
        </div>

        <div className="details-card">
          <p className="tagline">WHY IT MATTERS</p>
          <h2>KEY BENEFITS</h2>

          <ul className="benefit-list">
            {guide.benefits.map((benefit, index) => (
              <li key={index}>{benefit}</li>
            ))}
          </ul>

          <div className="recommendation">
            <h3>WORKOUT SUGGESTION</h3>
            <p>{guide.recommendation}</p>
          </div>
        </div>
      </div>

      <div className="details-footer">
        <h2>READY TO GET STRONGER?</h2>
        <Link to="/exercises" className="hero-button">
          EXPLORE MORE EXERCISES
        </Link>
      </div>
    </section>
  );
}

export default ExerciseDetails;
