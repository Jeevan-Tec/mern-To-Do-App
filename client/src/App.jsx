import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import "./style/App.css";
import AddTask from "./components/AddTask";
import List from "./components/List";
import UpdateTask from "./components/UpdateTask";
import SignUp from "./components/SignUp";
import Login from "./components/Login";
import Protected from "./components/Protected";
import AdminDashboard from "./components/AdminDashboard";
import AdminUsers from "./components/AdminUsers";
import UserDashboard from "./components/UserDashboard";
import AdminUserTasks from "./components/AdminUserTasks";
import ChangePassword from "./components/ChangePassword";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <Protected>
              <UserDashboard />
            </Protected>
          }
        />
        <Route
          path="/list"
          element={
            <Protected>
              <List />
            </Protected>
          }
        />
        <Route
          path="/add"
          element={
            <Protected>
              <AddTask />
            </Protected>
          }
        />
        <Route
          path="/update/:id"
          element={
            <Protected>
              <UpdateTask />
            </Protected>
          }
        />
        <Route
          path="/admin"
          element={
            <Protected adminOnly={true}>
              <AdminDashboard />
            </Protected>
          }
        />
        <Route
          path="/admin/users"
          element={
            <Protected adminOnly={true}>
              <AdminUsers />
            </Protected>
          }
        />
        <Route
          path="/admin/user-tasks/:id"
          element={
            <Protected adminOnly={true}>
              <AdminUserTasks />
            </Protected>
          }
        />
        <Route
          path="/change-password"
          element={
            <Protected>
              <ChangePassword />
            </Protected>
          }
        />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </>
  );
}

export default App;
