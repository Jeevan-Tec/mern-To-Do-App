import { Link, useNavigate } from "react-router-dom";
import "../style/navbar.css";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

function Navbar() {
  const [login, setLogin] = useState(localStorage.getItem("login"));
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  const handleLogout = () => {
    logout();
    setLogin(null);
    setTimeout(() => {
      navigate("/login");
    }, 0);
  };

  useEffect(() => {
    const handelStorage = () => {
      setLogin(localStorage.getItem("login"));
    };
    window.addEventListener("localStorage-change", handelStorage);
    return () => {
      window.removeEventListener("localStorage-change", handelStorage);
    };
  }, []);

  return (
    <nav className="navbar">
      <div className="logo">To Do App</div>
      <ul className="nav-links">
        {login ? (
          <>
            {user?.role === "admin" ? (
              <>
                <li>
                  <Link to="/admin">Dashboard</Link>
                </li>
                <li>
                  <Link to="/admin/users">Users</Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/">List</Link>
                </li>
                <li>
                  <Link to="/add">Add Task</Link>
                </li>
                <li>
                  <Link to="/change-password">Change Password</Link>
                </li>
              </>
            )}
            <li>
              <button
                className="theme-toggle"
                onClick={toggleTheme}
                title={isDarkMode ? "Light Mode" : "Dark Mode"}
              >
                {isDarkMode ? "☀️" : "🌙"}
              </button>
            </li>
            <li>
              <button onClick={handleLogout} className="logout-button">
                Logout
              </button>
            </li>
          </>
        ) : null}
      </ul>
    </nav>
  );
}

export default Navbar;
