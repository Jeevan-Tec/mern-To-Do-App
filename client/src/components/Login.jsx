import { useEffect, useState, useContext } from "react";
import "../style/addtask.css";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const [userData, setUserData] = useState({});
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    if (localStorage.getItem("login")) {
      navigate("/");
    }
  }, []);

  const handelLogin = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    let result = await fetch("http://localhost:3200/login", {
      method: "POST",
      body: JSON.stringify(userData),
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    result = await result.json();

    if (result.success) {
      localStorage.setItem("login", userData.email);
      login(result.email, result.role);
      window.dispatchEvent(new Event("localStorage-change"));
      navigate(result.role === "admin" ? "/admin" : "/");
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="Container">
      <h1>Login</h1>

      <form onSubmit={handelLogin}>
        <label>Email</label>
        <input
          value={userData.email || ""}
          onChange={(event) =>
            setUserData({ ...userData, email: event.target.value })
          }
          name="email"
          type="email"
          placeholder="Enter your email"
          autoComplete="username"
          required
        />
        <label>Password</label>
        <input
          value={userData.password || ""}
          onChange={(event) =>
            setUserData({ ...userData, password: event.target.value })
          }
          name="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        <button type="submit" className="submit">
          Login
        </button>
      </form>
      <Link className="link" to="/signup">
        Sign up
      </Link>
    </div>
  );
}
