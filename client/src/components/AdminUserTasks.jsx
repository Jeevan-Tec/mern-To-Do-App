import { Fragment, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../style/list.css";

export default function AdminUserTasks() {
  const { id } = useParams();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3200/admin/user-tasks/${id}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) setTasks(data.tasks || []);
      else setTasks([]);
    } catch (err) {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "complete":
        return "status-badge status-complete";
      case "in-process":
        return "status-badge status-in-process";
      case "pending":
      default:
        return "status-badge status-pending";
    }
  };

  return (
    <div className="list-container">
      <h1>User Tasks</h1>
      <button onClick={() => navigate(-1)} className="view-users-btn">
        Back
      </button>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <ul className="task-list">
          <li className="list-header"></li>
          <li className="list-header">S.No</li>
          <li className="list-header">Title</li>
          <li className="list-header">Description</li>
          <li className="list-header">Status</li>
          <li className="list-header">Delete</li>
          <li className="list-header">Update</li>

          {tasks.map((item, index) => (
            <Fragment key={item._id}>
              <li className="list-item"></li>
              <li className="list-item">{index + 1}</li>
              <li className="list-item">{item.title}</li>
              <li className="list-item">{item.description}</li>
              <li className="list-item">
                <span className={getStatusBadgeClass(item.status || "pending")}>
                  {item.status || "pending"}
                </span>
              </li>
              <li className="list-item">-</li>
              <li className="list-item">-</li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}
