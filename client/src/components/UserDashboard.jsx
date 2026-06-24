import { useEffect, useState } from "react";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "../style/dashboard.css";
import List from "./List";

export default function UserDashboard() {
  const [stats, setStats] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:3200/user/stats", {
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

  const maskEmail = (email) => {
    if (!email) return "";
    const [local, domain] = email.split("@");
    if (!domain) return "";
    const shown = local.length > 1 ? local[0] + "***" : "*";
    return `${shown}@${domain}`;
  };

  return (
    <div className="dashboard-container">
      <h1>Your Dashboard</h1>
      <p className="user-email">Logged in as: {maskEmail(user?.email)}</p>

      {stats ? (
        <div className="stats-grid">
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
              <div className="stat-label">Completed</div>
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
              <div className="stat-label">Pending</div>
              <div className="stat-value">{stats.pendingTasks}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="loading">Loading...</div>
      )}

      <hr style={{ margin: "30px 0" }} />
      <h2 style={{ marginBottom: 12 }}>Your Tasks</h2>
      <List />
    </div>
  );
}
