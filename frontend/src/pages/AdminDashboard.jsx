
import { useEffect, useState } from "react";
import API from "../api";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState({
    total_users: 0,
    total_exercises: 0,
    total_plans: 0,
    total_workouts: 0,
    total_enrollments: 0
  });

  const [users, setUsers] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [plans, setPlans] = useState([]);
  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [exerciseForm, setExerciseForm] = useState({
    name: "",
    category: "",
    difficulty: "Beginner",
    description: ""
  });

  const [planForm, setPlanForm] = useState({
    plan_name: "",
    description: "",
    duration_weeks: 4
  });

  const [editingExerciseId, setEditingExerciseId] = useState(null);
  const [editingPlanId, setEditingPlanId] = useState(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      setCurrentUser(
        JSON.parse(localStorage.getItem("flexfit_user"))
      );
    } catch {
      setCurrentUser(null);
    }

    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [
        statsResponse,
        usersResponse,
        exercisesResponse,
        plansResponse,
        messagesResponse
      ] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/users"),
        API.get("/admin/exercises"),
        API.get("/admin/plans"),
        API.get("/contact")
      ]);

      setStats(statsResponse.data);
      setUsers(usersResponse.data);
      setExercises(exercisesResponse.data);
      setPlans(plansResponse.data);
      setMessages(messagesResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }

  function showNotice(message) {
    setNotice(message);
    setError("");
  }

  function resetExerciseForm() {
    setExerciseForm({
      name: "",
      category: "",
      difficulty: "Beginner",
      description: ""
    });

    setEditingExerciseId(null);
  }

  function resetPlanForm() {
    setPlanForm({
      plan_name: "",
      description: "",
      duration_weeks: 4
    });

    setEditingPlanId(null);
  }

  async function handleRoleChange(userId, newRole) {
    if (Number(userId) === Number(currentUser?.id)) {
      setError("You cannot change your own administrator role.");
      return;
    }

    try {
      setError("");
      setNotice("");

      await API.put(`/admin/users/${userId}/role`, {
        role: newRole
      });

      showNotice("User role updated successfully.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update user role."
      );
    }
  }

  async function handleDeleteUser(user) {
    if (Number(user.id) === Number(currentUser?.id)) {
      setError("You cannot delete your own administrator account.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.full_name}'s account? Their workout history and plan enrollments will also be deleted.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await API.delete(`/admin/users/${user.id}`);

      showNotice(response.data.message);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete user."
      );
    }
  }

  function handleExerciseChange(event) {
    setExerciseForm({
      ...exerciseForm,
      [event.target.name]: event.target.value
    });
  }

  async function handleExerciseSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (editingExerciseId) {
        await API.put(
          `/admin/exercises/${editingExerciseId}`,
          exerciseForm
        );

        showNotice("Exercise updated successfully.");
      } else {
        await API.post("/admin/exercises", exerciseForm);

        showNotice("Exercise added successfully.");
      }

      resetExerciseForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save exercise."
      );
    } finally {
      setSaving(false);
    }
  }

  function startExerciseEdit(exercise) {
    setExerciseForm({
      name: exercise.name || "",
      category: exercise.category || "",
      difficulty: exercise.difficulty || "Beginner",
      description: exercise.description || ""
    });

    setEditingExerciseId(exercise.id);
    setNotice("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeleteExercise(exercise) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${exercise.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await API.delete(
        `/admin/exercises/${exercise.id}`
      );

      showNotice(response.data.message);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete exercise."
      );
    }
  }

  function handlePlanChange(event) {
    setPlanForm({
      ...planForm,
      [event.target.name]: event.target.value
    });
  }

  async function handlePlanSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const formData = {
        ...planForm,
        duration_weeks: Number(planForm.duration_weeks)
      };

      if (editingPlanId) {
        await API.put(
          `/admin/plans/${editingPlanId}`,
          formData
        );

        showNotice("Workout plan updated successfully.");
      } else {
        await API.post("/admin/plans", formData);

        showNotice("Workout plan created successfully.");
      }

      resetPlanForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save workout plan."
      );
    } finally {
      setSaving(false);
    }
  }

  function startPlanEdit(plan) {
    setPlanForm({
      plan_name: plan.plan_name || "",
      description: plan.description || "",
      duration_weeks: plan.duration_weeks || 4
    });

    setEditingPlanId(plan.id);
    setNotice("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeletePlan(plan) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${plan.plan_name}? This will also remove its enrollments.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await API.delete(
        `/admin/plans/${plan.id}`
      );

      showNotice(response.data.message);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete workout plan."
      );
    }
  }

  async function handleDeleteMessage(message) {
    const confirmed = window.confirm(
      `Delete the message from ${message.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await API.delete(
        `/contact/${message.id}`
      );

      showNotice(response.data.message);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete contact message."
      );
    }
  }

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "exercises", label: "Exercises" },
    { id: "plans", label: "Workout Plans" },
    {
      id: "messages",
      label: `Contact Messages (${messages.length})`
    }
  ];

  if (loading) {
    return (
      <section className="admin-page">
        <div className="admin-loading">
          <p>Loading admin dashboard...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-page">

      <div className="admin-header">
        <p className="tagline">FLEXFIT ADMINISTRATION</p>
        <h1>ADMIN DASHBOARD</h1>
        <p>
          Manage members, exercises, workout plans and messages.
        </p>
      </div>

      {error && (
        <p className="admin-error">{error}</p>
      )}

      {notice && (
        <p className="admin-notice">{notice}</p>
      )}

      <nav className="admin-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activeTab === tab.id ? "active" : ""
            }
            aria-current={
              activeTab === tab.id ? "page" : undefined
            }
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <section className="admin-overview">
          <div className="admin-section-heading">
            <p className="tagline">AT A GLANCE</p>
            <h2>Platform Overview</h2>
            <p>
              A summary of activity across your FlexFit platform.
            </p>
          </div>

          <div className="admin-stats">
            <article className="admin-stat-card">
              <h3>Total Users</h3>
              <p>{stats.total_users}</p>
            </article>

            <article className="admin-stat-card">
              <h3>Total Exercises</h3>
              <p>{stats.total_exercises}</p>
            </article>

            <article className="admin-stat-card">
              <h3>Workout Plans</h3>
              <p>{stats.total_plans}</p>
            </article>

            <article className="admin-stat-card">
              <h3>Workouts Recorded</h3>
              <p>{stats.total_workouts}</p>
            </article>

            <article className="admin-stat-card">
              <h3>Plan Enrollments</h3>
              <p>{stats.total_enrollments}</p>
            </article>

            <article className="admin-stat-card">
              <h3>Contact Messages</h3>
              <p>{messages.length}</p>
            </article>
          </div>

          <div className="admin-welcome">
            <p className="tagline">YOUR CONTROL CENTRE</p>
            <h2>
              Welcome, {currentUser?.full_name || "Administrator"}
            </h2>
            <p>
              Use the navigation above to manage members,
              maintain the exercise library, create training
              programmes and respond to contact messages.
            </p>
          </div>
        </section>
      )}

      {/* USERS */}
      {activeTab === "users" && (
        <section className="admin-users">
          <div className="admin-section-heading">
            <p className="tagline">MEMBER DIRECTORY</p>
            <h2>User Management</h2>
            <p>Total registered users: {users.length}</p>
          </div>

          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.full_name}</td>
                      <td>{user.email}</td>
                      <td>
                        <select
                          value={user.role}
                          disabled={
                            Number(user.id) === Number(currentUser?.id)
                          }
                          onChange={(event) =>
                            handleRoleChange(
                              user.id,
                              event.target.value
                            )
                          }
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        {user.created_at
                          ? new Date(user.created_at).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={
                            Number(user.id) === Number(currentUser?.id)
                          }
                          onClick={() => handleDeleteUser(user)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* EXERCISES */}
      {activeTab === "exercises" && (
        <section className="admin-exercises">
          <div className="admin-section-heading">
            <p className="tagline">TRAINING LIBRARY</p>
            <h2>Exercise Management</h2>
            <p>
              Add new movements or maintain existing exercises.
            </p>
          </div>

          <form
            className="admin-form"
            onSubmit={handleExerciseSubmit}
          >
            <h3>
              {editingExerciseId ? "Edit Exercise" : "Add New Exercise"}
            </h3>

            <label>Exercise Name</label>
            <input
              type="text"
              name="name"
              value={exerciseForm.name}
              onChange={handleExerciseChange}
              placeholder="Enter exercise name"
              required
            />

            <label>Category</label>
            <input
              type="text"
              name="category"
              value={exerciseForm.category}
              onChange={handleExerciseChange}
              placeholder="Example: Chest, Legs, Core"
              required
            />

            <label>Difficulty</label>
            <select
              name="difficulty"
              value={exerciseForm.difficulty}
              onChange={handleExerciseChange}
              required
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <label>Description</label>
            <textarea
              name="description"
              value={exerciseForm.description}
              onChange={handleExerciseChange}
              placeholder="Enter exercise description"
            />

            <div className="admin-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingExerciseId
                    ? "Update Exercise"
                    : "Add Exercise"}
              </button>

              {editingExerciseId && (
                <button
                  type="button"
                  onClick={resetExerciseForm}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="admin-list-heading">
            <h3>Existing Exercises</h3>
            <span>{exercises.length} exercises</span>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {exercises.map((exercise) => (
                  <tr key={exercise.id}>
                    <td>{exercise.id}</td>
                    <td>{exercise.name}</td>
                    <td>{exercise.category}</td>
                    <td>{exercise.difficulty}</td>
                    <td>
                      <div className="admin-action-buttons">
                        <button
                          type="button"
                          onClick={() => startExerciseEdit(exercise)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteExercise(exercise)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* WORKOUT PLANS */}
      {activeTab === "plans" && (
        <section className="admin-plans">
          <div className="admin-section-heading">
            <p className="tagline">TRAINING PROGRAMMES</p>
            <h2>Workout Plan Management</h2>
            <p>
              Create and maintain structured training programmes.
            </p>
          </div>

          <form
            className="admin-form"
            onSubmit={handlePlanSubmit}
          >
            <h3>
              {editingPlanId
                ? "Edit Workout Plan"
                : "Create Workout Plan"}
            </h3>

            <label>Plan Name</label>
            <input
              type="text"
              name="plan_name"
              value={planForm.plan_name}
              onChange={handlePlanChange}
              placeholder="Enter workout plan name"
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={planForm.description}
              onChange={handlePlanChange}
              placeholder="Describe the workout plan"
            />

            <label>Duration (Weeks)</label>
            <input
              type="number"
              name="duration_weeks"
              min="1"
              value={planForm.duration_weeks}
              onChange={handlePlanChange}
              required
            />

            <div className="admin-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingPlanId
                    ? "Update Plan"
                    : "Create Plan"}
              </button>

              {editingPlanId && (
                <button
                  type="button"
                  onClick={resetPlanForm}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="admin-list-heading">
            <h3>Existing Workout Plans</h3>
            <span>{plans.length} plans</span>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Plan Name</th>
                  <th>Duration</th>
                  <th>Enrolled Users</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id}>
                    <td>{plan.id}</td>
                    <td>{plan.plan_name}</td>
                    <td>{plan.duration_weeks} weeks</td>
                    <td>{plan.enrolled_users}</td>
                    <td>
                      <div className="admin-action-buttons">
                        <button
                          type="button"
                          onClick={() => startPlanEdit(plan)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePlan(plan)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CONTACT MESSAGES */}
      {activeTab === "messages" && (
        <section className="admin-messages">
          <div className="admin-section-heading">
            <p className="tagline">MEMBER COMMUNICATION</p>
            <h2>Contact Messages</h2>
            <p>Total messages received: {messages.length}</p>
          </div>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={loadData}
          >
            Refresh Messages
          </button>

          {messages.length === 0 ? (
            <p>No contact messages received yet.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Sender</th>
                    <th>Email</th>
                    <th>Subject</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {messages.map((message) => (
                    <tr key={message.id}>
                      <td>{message.id}</td>
                      <td>{message.name}</td>
                      <td>
                        <a href={`mailto:${message.email}`}>
                          {message.email}
                        </a>
                      </td>
                      <td>{message.subject}</td>
                      <td className="admin-message-content">
                        {message.message}
                      </td>
                      <td>
                        {message.created_at
                          ? new Date(
                              message.created_at
                            ).toLocaleString()
                          : "-"}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteMessage(message)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

    </section>
  );
}

export default AdminDashboard;
