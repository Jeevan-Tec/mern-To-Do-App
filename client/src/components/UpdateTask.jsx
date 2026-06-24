import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../style/addtask.css";

export default function UpdateTask() {
  const [taskData, setTaskData] = useState({});
  const navigate = useNavigate();

  const { id } = useParams(); // ✅ FIXED
  console.log(id);

  useEffect(() => {
    getTask(id);
  }, [id]);

  const getTask = async (id) => {
    let task = await fetch(`http://localhost:3200/task/` + id, {
      credentials: "include",
    });

    task = await task.json();
    if (task.result) {
      setTaskData(task.result);
    }
  };

  const updateTask = async () => {
    console.log("fuction called", taskData);

    let task = await fetch("http://localhost:3200/update-task", {
      method: "put",
      body: JSON.stringify(taskData),
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    task = await task.json();
    if (task) {
      navigate("/");
    }
  };

  return (
    <div className="Container">
      <h1>Update Task</h1>

      <label>Title</label>
      <input
        value={taskData?.title}
        type="text"
        placeholder="Enter title"
        onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
      />

      <label>Description</label>
      <textarea
        value={taskData?.description}
        placeholder="Enter description"
        onChange={(e) =>
          setTaskData({ ...taskData, description: e.target.value })
        }
      />

      <label>Status</label>
      <select
        value={taskData?.status || "pending"}
        onChange={(e) => setTaskData({ ...taskData, status: e.target.value })}
        className="status-select"
      >
        <option value="pending">Pending</option>
        <option value="in-process">In Process</option>
        <option value="complete">Complete</option>
      </select>

      <button onClick={updateTask} className="submit">
        Update Task
      </button>
    </div>
  );
}
