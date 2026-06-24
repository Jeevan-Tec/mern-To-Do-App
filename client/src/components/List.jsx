import { Fragment, useEffect, useState, useContext } from "react";
import "../style/list.css";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function List() {
  const [taskData, setTaskData] = useState();
  const [selectedTask, setSelectedTask] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    getListData();
  }, []);

  const getListData = async () => {
    let list = await fetch("http://localhost:3200/tasks", {
      credentials: "include",
    });
    list = await list.json();

    console.log(list);

    if (list.success) {
      setTaskData(list.result);
    } else {
      alert("try after some time");
    }
  };

  const deleteTask = async (id) => {
    let item = await fetch("http://localhost:3200/delete/" + id, {
      credentials: "include",
      method: "delete",
    });

    item = await item.json();

    console.log(item);

    if (item.success) {
      getListData();
    }
  };

  const selectAll = (event) => {
    console.log(event.target.checked);

    if (event.target.checked) {
      let items = taskData.map((item) => item._id);
      console.log(items);
      setSelectedTask(items);
    } else {
      setSelectedTask([]);
    }
  };

  const selectSingleItem = (id) => {
    console.log(id);

    if (selectedTask.includes(id)) {
      let items = selectedTask.filter((item) => item !== id);
      setSelectedTask(items);
    } else {
      setSelectedTask([id, ...selectedTask]);
    }
  };

  const deleteMultiple = async () => {
    console.log(selectedTask);

    let item = await fetch("http://localhost:3200/delete-multiple", {
      method: "DELETE",
      credentials: "include",
      body: JSON.stringify(selectedTask),
      headers: {
        "Content-Type": "application/json",
      },
    });

    item = await item.json();
    console.log(item);

    if (item.success) {
      getListData();
    } else {
      alert("try after some time");
    }
  };

  const updateStatus = async (id, newStatus) => {
    let response = await fetch("http://localhost:3200/update-status", {
      method: "PUT",
      credentials: "include",
      body: JSON.stringify({ _id: id, status: newStatus }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    response = await response.json();
    if (response.success) {
      getListData();
    } else {
      alert("Failed to update status");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "complete":
        return "status-badge status-complete";
      case "in-process":
        return "status-badge status-in-process";
      case "pending":
        return "status-badge status-pending";
      default:
        return "status-badge status-pending";
    }
  };

  return (
    <div className="list-container">
      <h1>To Do List</h1>
      {user?.role !== "admin" ? (
        <button
          onClick={deleteMultiple}
          className="delete-item delete-multiple"
        >
          Delete
        </button>
      ) : null}
      <ul className="task-list">
        <li className="list-header">
          <input onChange={selectAll} type="checkbox" />
        </li>
        <li className="list-header">S.No</li>
        <li className="list-header">Title</li>
        <li className="list-header">Description</li>
        <li className="list-header">Status</li>
        <li className="list-header">Delete</li>
        <li className="list-header">Update</li>

        {taskData &&
          taskData.map((item, index) => (
            <Fragment key={item._id}>
              <li className="list-item">
                <input
                  onChange={() => selectSingleItem(item._id)}
                  checked={selectedTask.includes(item._id)}
                  type="checkbox"
                />
              </li>
              <li className="list-item">{index + 1}</li>
              <li className="list-item">{item.title}</li>
              <li className="list-item">{item.description}</li>
              <li className="list-item">
                {user?.role === "admin" ? (
                  <span
                    className={getStatusBadgeClass(item.status || "pending")}
                  >
                    {item.status || "pending"}
                  </span>
                ) : (
                  <select
                    value={item.status || "pending"}
                    onChange={(e) => updateStatus(item._id, e.target.value)}
                    className="status-select-inline"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-process">In Process</option>
                    <option value="complete">Complete</option>
                  </select>
                )}
              </li>
              <li className="list-item">
                {user?.role === "admin" ? (
                  "-"
                ) : (
                  <button
                    onClick={() => deleteTask(item._id)}
                    className="delete-item"
                  >
                    Delete
                  </button>
                )}
              </li>
              <li className="list-item">
                {user?.role === "admin" ? (
                  "-"
                ) : (
                  <Link to={"update/" + item._id} className="update-item">
                    Update
                  </Link>
                )}
              </li>
            </Fragment>
          ))}
      </ul>
    </div>
  );
}
