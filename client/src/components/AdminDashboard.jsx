import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:3200/admin/stats", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  return (
    <div className="dashboard-container">
      <h1>Admin Dashboard</h1>

      {stats ? (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <div className="stat-label">Total Users</div>
                <div className="stat-value">{stats.totalUsers}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-content">
                <div className="stat-label">Total Tasks</div>
                <div className="stat-value">{stats.totalTasks}</div>
              </div>
            </div>

            <div className="stat-card completed">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-label">Completed Tasks</div>
                <div className="stat-value">{stats.completedTasks}</div>
              </div>
            </div>

            <div className="stat-card in-process">
              <div className="stat-icon">⚙️</div>
              <div className="stat-content">
                <div className="stat-label">In Process</div>
                <div className="stat-value">{stats.inProcessTasks}</div>
              </div>
            </div>

            <div className="stat-card pending">
              <div className="stat-icon">⏳</div>
              <div className="stat-content">
                <div className="stat-label">Pending Tasks</div>
                <div className="stat-value">{stats.pendingTasks}</div>
              </div>
            </div>
          </div>

          <button
            className="view-users-btn"
            onClick={() => navigate("/admin/users")}
          >
            View All Users
          </button>
        </>
      ) : (
        <div className="loading">Loading...</div>
      )}
    </div>
  );
}
