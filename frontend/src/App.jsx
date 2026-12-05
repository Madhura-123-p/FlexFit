
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import Home from "./pages/Home";
import Exercises from "./pages/Exercises";
import ExerciseDetails from "./pages/ExerciseDetails";
import WorkoutPlans from "./pages/WorkoutPlans";
import WorkoutPlanDetails from "./pages/WorkoutPlanDetails";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";

import "./App.css";

function App() {
  return (
    <div className="app">
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/exercises"
            element={<Exercises />}
          />

          <Route
            path="/exercises/:id"
            element={<ExerciseDetails />}
          />

          <Route
            path="/plans"
            element={<WorkoutPlans />}
          />

          <Route
            path="/plans/:id"
            element={<WorkoutPlanDetails />}
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route
            path="*"
            element={
              <section className="not-found">
                <h1>PAGE NOT FOUND</h1>
                <p>
                  The page you are looking for does not exist.
                </p>
                <a href="/" className="outline-button">
                  RETURN HOME
                </a>
              </section>
            }
          />
        </Routes>
      </main>

      <footer className="site-footer">
        <h2>
          FLEX<span>FIT</span>
        </h2>

        <p>BUILD YOUR STRENGTH. OWN YOUR JOURNEY.</p>

        <p>© 2026 FLEXFIT. ALL RIGHTS RESERVED.</p>
      </footer>
    </div>
  );
}

export default App;
