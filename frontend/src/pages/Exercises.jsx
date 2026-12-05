
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import exerciseImages from "../data/exerciseImages";

function Exercises({ preview = false }) {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const categories = [
    "All",
    "Chest",
    "Legs",
    "Core",
    "Back",
    "Full Body",
    "Shoulders",
    "Arms"
  ];

  useEffect(() => {
    const fetchExercises = async () => {
      setLoading(true);
      setError("");

      try {
        const response =
          selectedCategory === "All"
            ? await API.get("/exercises")
            : await API.get(
                `/exercises/category/${encodeURIComponent(selectedCategory)}`
              );

        setExercises(response.data);
      } catch (err) {
        console.error("Error fetching exercises:", err);
        setError("Unable to load exercises. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchExercises();
  }, [selectedCategory]);

  const filteredExercises = exercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayedExercises = preview
    ? filteredExercises.slice(0, 4)
    : filteredExercises;

  return (
    <div className="exercise-library">

      {!preview && (
        <div className="exercise-library-header">
          <p className="eyebrow">THE MOVEMENT COLLECTION</p>
          <h1>Explore Exercises</h1>
          <p>
            Build strength, improve endurance and discover movements
            that help you perform at your best.
          </p>
        </div>
      )}

      {!preview && (
        <div className="exercise-toolbar">
          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  selectedCategory === category
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="exercise-search"
            placeholder="Search exercises..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      {loading ? (
        <p className="status-message">Loading exercises...</p>
      ) : error ? (
        <p className="status-message error-message">{error}</p>
      ) : displayedExercises.length === 0 ? (
        <p className="status-message">No exercises found.</p>
      ) : (
        <div className="exercise-grid">
          {displayedExercises.map((exercise, index) => {
            const image = exerciseImages[exercise.name];

            return (
              <article className="exercise-card" key={exercise.id}>
                <Link
                  to={`/exercises/${exercise.id}`}
                  className="exercise-image-link"
                  aria-label={`View ${exercise.name} details`}
                >
                  <div className="exercise-image">
                    <img
                      src={image?.url}
                      alt={image?.alt || `${exercise.name} exercise`}
                      loading={index > 2 ? "lazy" : "eager"}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                        event.currentTarget.parentElement.classList.add(
                          "image-fallback"
                        );
                      }}
                    />

                    <span className="exercise-image-category">
                      {exercise.category}
                    </span>

                    <span className="exercise-image-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </Link>

                <div className="exercise-card-content">
                  <div className="exercise-card-meta">
                    <span className="difficulty-label">
                      {exercise.difficulty}
                    </span>
                    <span className="exercise-category">
                      {exercise.category}
                    </span>
                  </div>

                  <h3>{exercise.name}</h3>

                  <p className="exercise-description">
                    {exercise.description}
                  </p>

                  <Link
                    to={`/exercises/${exercise.id}`}
                    className="details-link"
                  >
                    EXPLORE EXERCISE <span>↗</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {preview && !loading && !error && (
        <div className="view-all-container">
          <Link to="/exercises" className="outline-button">
            EXPLORE THE COLLECTION <span>↗</span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default Exercises;
