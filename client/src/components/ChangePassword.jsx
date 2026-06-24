import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "../style/addtask.css";

export default function ChangePassword() {
  const { user } = useContext(AuthContext);
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: "error", msg: "New passwords do not match" });
      return;
    }

    try {
      const res = await fetch("http://localhost:3200/change-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus({ type: "success", msg: "Password changed successfully" });
        setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setStatus({
          type: "error",
          msg: data.msg || "Failed to change password",
        });
      }
    } catch (err) {
      setStatus({ type: "error", msg: "Server error" });
    }
  };

  return (
    <div className="Container">
      <h1>Change Password</h1>
      <form onSubmit={handleSubmit}>
        <label>Current Password</label>
        <input
          type="password"
          value={form.currentPassword}
          onChange={(e) =>
            setForm({ ...form, currentPassword: e.target.value })
          }
          required
        />

        <label>New Password</label>
        <input
          type="password"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          required
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={form.confirmPassword}
          onChange={(e) =>
            setForm({ ...form, confirmPassword: e.target.value })
          }
          required
        />

        <button type="submit" className="submit">
          Change Password
        </button>
      </form>

      {status ? (
        <div
          style={{
            marginTop: 12,
            color: status.type === "error" ? "#e74c3c" : "#2ecc71",
          }}
        >
          {status.msg}
        </div>
      ) : null}
    </div>
  );
}
