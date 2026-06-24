import express from "express";
import cors from "cors";
import { ObjectId } from "mongodb";
import { collectionName, connection } from "./dbcongif.js";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
const app = express();

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(cookieParser());
app.post("/login", async (req, res) => {
  const userData = req.body;
  if (userData.email && userData.password) {
    // Check for admin
    const isAdmin =
      userData.email === "admin@g.com" && userData.password === "admin@12345";

    let user = null;
    if (isAdmin) {
      user = { email: userData.email, role: "admin" };
    } else {
      const db = await connection();
      const collection = await db.collection("users");
      user = await collection.findOne({
        email: userData.email,
        password: userData.password,
      });
      if (user) {
        user.role = "user";
      }
    }

    if (user) {
      const tokenData = { email: user.email, role: user.role };
      jwt.sign(tokenData, "Google", { expiresIn: "5d" }, (error, token) => {
        res.cookie("token", token, {
          httpOnly: false,
          maxAge: 5 * 24 * 60 * 60 * 1000,
          sameSite: "lax",
        });
        res.send({
          success: true,
          msg: "login done",
          token,
          email: user.email,
          role: user.role,
        });
      });
    } else {
      res.send({
        success: false,
        msg: "login not done",
      });
    }
  }
});
app.post("/signup", async (req, res) => {
  const userData = req.body;
  if (userData.email && userData.password) {
    const db = await connection();
    const collection = await db.collection("users");
    const userWithRole = { ...userData, role: "user" };
    const result = await collection.insertOne(userWithRole);
    if (result) {
      const tokenData = { email: userData.email, role: "user" };
      jwt.sign(tokenData, "Google", { expiresIn: "5d" }, (error, token) => {
        res.cookie("token", token, {
          httpOnly: false,
          maxAge: 5 * 24 * 60 * 60 * 1000,
          sameSite: "lax",
        });
        res.send({
          success: true,
          msg: "signup done",
          token,
          email: userData.email,
          role: "user",
        });
      });
    } else {
      res.send({
        success: false,
        msg: "signup not done",
      });
    }
  }
});
app.post("/add-task", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);
  // Set default status to 'pending' if not provided
  const taskData = {
    ...req.body,
    userEmail: req.user.email,
    status: req.body.status || "pending",
    createdAt: new Date(),
  };
  const result = await collection.insertOne(taskData);

  if (result) {
    res.send({
      message: "new task add",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "task not add",
      success: false,
    });
  }
});

app.get("/tasks", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);

  // Admin sees all tasks, users see only their tasks
  const query = req.user.role === "admin" ? {} : { userEmail: req.user.email };
  const result = await collection.find(query).toArray();

  if (result) {
    res.send({
      message: "tasks fetched",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "task list not fetched",
      success: false,
    });
  }
});

app.get("/task/:id", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);
  const id = req.params.id;
  const result = await collection.findOne({ _id: new ObjectId(id) });

  if (result) {
    res.send({
      message: "new task list fetched",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "task list not fetched",
      success: false,
    });
  }
});

app.put("/update-task", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);

  const { _id, ...fields } = req.body;
  const update = { $set: fields };

  // Admin is not allowed to modify users' tasks
  if (req.user.role === "admin") {
    return res
      .status(403)
      .send({
        message: "Admins are not allowed to modify user tasks",
        success: false,
      });
  }

  // Ensure only the task owner can update the task
  const existing = await collection.findOne({ _id: new ObjectId(_id) });
  if (!existing) {
    return res.status(404).send({ message: "Task not found", success: false });
  }

  if (existing.userEmail !== req.user.email) {
    return res
      .status(403)
      .send({
        message: "Forbidden: cannot modify another user's task",
        success: false,
      });
  }

  const result = await collection.updateOne({ _id: new ObjectId(_id) }, update);

  if (result.modifiedCount > 0) {
    res.send({
      message: "task data updated",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "Update failed",
      success: false,
    });
  }
});

app.put("/update-status", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);

  const { _id, status } = req.body;
  const validStatuses = ["pending", "in-process", "complete"];

  if (!validStatuses.includes(status)) {
    return res.status(400).send({
      message: "Invalid status value",
      success: false,
    });
  }

  // Admin is not allowed to modify users' tasks
  if (req.user.role === "admin") {
    return res
      .status(403)
      .send({
        message: "Admins are not allowed to modify user tasks",
        success: false,
      });
  }

  // Ensure only the task owner can update the status
  const existing = await collection.findOne({ _id: new ObjectId(_id) });
  if (!existing) {
    return res.status(404).send({ message: "Task not found", success: false });
  }

  if (existing.userEmail !== req.user.email) {
    return res
      .status(403)
      .send({
        message: "Forbidden: cannot modify another user's task",
        success: false,
      });
  }

  const result = await collection.updateOne(
    { _id: new ObjectId(_id) },
    { $set: { status } },
  );

  if (result.modifiedCount > 0) {
    res.send({
      message: "task status updated",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "Update failed",
      success: false,
    });
  }
});

app.delete("/delete/:id", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const id = req.params.id;
  const collection = await db.collection(collectionName);

  // Admin is not allowed to delete users' tasks
  if (req.user.role === "admin") {
    return res
      .status(403)
      .send({
        message: "Admins are not allowed to delete user tasks",
        success: false,
      });
  }

  // Ensure only the task owner can delete the task
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) {
    return res.status(404).send({ message: "Task not found", success: false });
  }

  if (existing.userEmail !== req.user.email) {
    return res
      .status(403)
      .send({
        message: "Forbidden: cannot delete another user's task",
        success: false,
      });
  }

  const result = await collection.deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount > 0) {
    res.send({
      message: "task deleted",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "task not deleted",
      success: false,
    });
  }
});

app.delete("/delete-multiple", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const Ids = req.body;
  const deleteTaskIda = Ids.map((item) => new ObjectId(item));
  console.log(Ids);
  const collection = await db.collection(collectionName);

  // Admin is not allowed to delete users' tasks
  if (req.user.role === "admin") {
    return res
      .status(403)
      .send({
        message: "Admins are not allowed to delete user tasks",
        success: false,
      });
  }

  // Ensure all tasks belong to the requesting user
  const tasks = await collection
    .find({ _id: { $in: deleteTaskIda } })
    .toArray();
  const notOwner = tasks.find((t) => t.userEmail !== req.user.email);
  if (notOwner) {
    return res
      .status(403)
      .send({
        message: "Forbidden: cannot delete another user's tasks",
        success: false,
      });
  }

  const result = await collection.deleteMany({ _id: { $in: deleteTaskIda } });

  if (result.deletedCount > 0) {
    res.send({
      message: "task deleted",
      success: true,
      result,
    });
  } else {
    res.send({
      message: "task not deleted",
      success: false,
    });
  }
});

function verifyJWTToken(req, res, next) {
  const token = req.cookies["token"];
  if (!token) {
    return res.status(401).send({ msg: "invalid token", success: false });
  }
  jwt.verify(token, "Google", (error, decoded) => {
    if (error) {
      return res.status(401).send({
        msg: "invalid token",
        success: false,
      });
    }
    req.user = decoded;
    next();
  });
}

// Admin endpoints
app.get("/admin/users", verifyJWTToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send({ msg: "Access denied", success: false });
  }

  const db = await connection();
  const usersCollection = await db.collection("users");
  const tasksCollection = await db.collection(collectionName);

  // Fetch all users except the hard-coded admin email.
  // This also covers older user documents that may not have a `role` field set.
  const users = await usersCollection
    .find({ email: { $ne: "admin@g.com" } })
    .toArray();

  // Get task count for each user
  const usersWithTaskCount = await Promise.all(
    users.map(async (user) => {
      const taskCount = await tasksCollection.countDocuments({
        userEmail: user.email,
      });
      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        taskCount,
      };
    }),
  );

  res.send({
    success: true,
    users: usersWithTaskCount,
  });
});

app.get("/admin/stats", verifyJWTToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send({ msg: "Access denied", success: false });
  }

  const db = await connection();
  const usersCollection = await db.collection("users");
  const tasksCollection = await db.collection(collectionName);

  const totalUsers = await usersCollection.countDocuments({ role: "user" });
  const totalTasks = await tasksCollection.countDocuments();
  const completedTasks = await tasksCollection.countDocuments({
    status: "complete",
  });
  const inProcessTasks = await tasksCollection.countDocuments({
    status: "in-process",
  });
  const pendingTasks = await tasksCollection.countDocuments({
    status: "pending",
  });

  res.send({
    success: true,
    stats: {
      totalUsers,
      totalTasks,
      completedTasks,
      inProcessTasks,
      pendingTasks,
    },
  });
});

// Get tasks for a specific user (admin only)
app.get("/admin/user-tasks/:id", verifyJWTToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send({ msg: "Access denied", success: false });
  }

  const userId = req.params.id;
  const db = await connection();
  const usersCollection = await db.collection("users");
  const tasksCollection = await db.collection(collectionName);

  try {
    const user = await usersCollection.findOne({ _id: new ObjectId(userId) });
    if (!user) {
      return res.status(404).send({ success: false, msg: "User not found" });
    }

    const userEmail = user.email;
    const tasks = await tasksCollection.find({ userEmail }).toArray();

    res.send({ success: true, tasks });
  } catch (err) {
    res.status(500).send({ success: false, msg: "Server error" });
  }
});

app.get("/user/stats", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const tasksCollection = await db.collection(collectionName);

  const userEmail = req.user.email;
  const totalTasks = await tasksCollection.countDocuments({
    userEmail,
  });
  const completedTasks = await tasksCollection.countDocuments({
    userEmail,
    status: "complete",
  });
  const inProcessTasks = await tasksCollection.countDocuments({
    userEmail,
    status: "in-process",
  });
  const pendingTasks = await tasksCollection.countDocuments({
    userEmail,
    status: "pending",
  });

  res.send({
    success: true,
    stats: {
      totalTasks,
      completedTasks,
      inProcessTasks,
      pendingTasks,
    },
  });
});

// Change password
app.post("/change-password", verifyJWTToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userEmail = req.user.email;

  if (!currentPassword || !newPassword) {
    return res.status(400).send({ success: false, msg: "Missing parameters" });
  }

  // Do not allow changing the hard-coded admin password via this endpoint
  if (userEmail === "admin@g.com") {
    return res
      .status(400)
      .send({ success: false, msg: "Admin password cannot be changed here" });
  }

  const db = await connection();
  const usersCollection = await db.collection("users");

  const user = await usersCollection.findOne({
    email: userEmail,
    password: currentPassword,
  });
  if (!user) {
    return res
      .status(400)
      .send({ success: false, msg: "Current password is incorrect" });
  }

  const result = await usersCollection.updateOne(
    { email: userEmail },
    { $set: { password: newPassword } },
  );

  if (result.modifiedCount > 0) {
    res.send({ success: true, msg: "Password updated" });
  } else {
    res.status(500).send({ success: false, msg: "Failed to update password" });
  }
});

app.listen(3200, () => {
  console.log("Server running on port 3200");
});
