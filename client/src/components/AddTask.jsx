import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/addtask.css";

export default function AddTask() {
  const [taskData, setTaskData] = useState({
    title: "",
    description: "",
  });

  const navigate = useNavigate();

  const handleAddTask = async () => {
    console.log(taskData);

    let result = await fetch("http://localhost:3200/add-task", {
      method: "POST",
      body: JSON.stringify(taskData),
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    result = await result.json();

    if (result.success) {
      console.log("data stored");
      navigate("/");
    } else {
      alert("try after some time");
    }
  };

  return (
    <div className="Container">
      <h1>Add New Task</h1>

      <label>Title</label>
      <input
        type="text"
        placeholder="Enter title"
        onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
      />

      <label>Description</label>
      <textarea
        placeholder="Enter description"
        onChange={(e) =>
          setTaskData({ ...taskData, description: e.target.value })
        }
      />

      {/* Status is set server-side to 'pending' by default. Users can update status from the list or update page. */}

      <button onClick={handleAddTask} className="submit">
        Add Task
      </button>
    </div>
  );
}
