import { useState, useEffect, useContext } from "react";
import "../style/addtask.css";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function SignUp() {
  const [userData, setUserData] = useState({});
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    if (localStorage.getItem("login")) {
      navigate("/");
    }
  }, []);

  const handelSignUp = async () => {
    let result = await fetch("http://localhost:3200/signup", {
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
      navigate("/");
    } else {
      alert("Signup failed, try again");
    }
  };

  return (
    <div className="Container">
      <h1>Sign Up</h1>

      <label>Name</label>
      <input
        onChange={(event) =>
          setUserData({ ...userData, name: event.target.value })
        }
        name="name"
        type="text"
        placeholder="Enter user name"
      />
      <label>Email</label>
      <input
        onChange={(event) =>
          setUserData({ ...userData, email: event.target.value })
        }
        name="email"
        type="text"
        placeholder="Enter user email"
      />
      <label>Password</label>
      <input
        onChange={(event) =>
          setUserData({ ...userData, password: event.target.value })
        }
        name="password"
        type="password"
        placeholder="Enter user password"
      />

      <button onClick={handelSignUp} className="submit">
        Signup
      </button>
      <Link className="link" to="/login">
        Login
      </Link>
    </div>
  );
}
