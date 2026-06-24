# Mern-To-Do-app

Full-stack To-Do application (MERN-style) with user authentication, admin panel, dark mode and task status management.

Note: This workspace already contains two folders: `client/` (React + Vite) and `server/` (Node + Express). The server currently uses a MongoDB Atlas connection string in `server/dbcongif.js`.

---

## Project Overview

This project is a simple To-Do application with:

- User sign-up / login (JWT stored as cookie)
- Admin user (email: `admin@g.com`, password: `admin@12345`) with an admin dashboard
- Each user has their own tasks; admin can view all users and tasks
- Task statuses: `pending`, `in-process`, `complete`
- Dark mode toggle
- Modern UI with animations (Vite + React)

The app is split into two folders:

- `client/` — React front-end using Vite
- `server/` — Express API server using MongoDB

---

## Tech Stack

- Frontend: React 19, Vite
- Backend: Node.js, Express
- Database: MongoDB (Atlas or local)
- Auth: JWT (token sent as cookie)
- Styling: CSS with animations

---

## Features (in simple words)

- Sign up and login for users.
- Admin dashboard (local testing/admin account exists; see Developer notes below).
- Users can add, update, delete tasks. New tasks default to `pending` and users can update task status from the list view.
- Inline status updates are available on the task list for quick changes.
- The task list shows separate action controls for `Delete` and `Update` for each task.
- Login form submits on Enter (keyboard friendly).
- Change Password: users can change their password from the UI (non-admin users only).
- User emails/IDs are masked or hidden in public lists (admin sees names + task counts but not raw emails).
- Dark mode toggle persisted in `localStorage`.
- Dashboard pages for users and admin with stats and counts.

---

## Local Admin (testing)

The project includes a simple local admin check (for convenience during development). The admin account is not managed in the same way as regular users and is intended for local testing only. To see or change the admin credentials, open `server/index.js` and update the hard-coded check or create a proper admin user in your `users` collection.

Recommended: for production or team testing, create an admin user record in the database (and remove hard-coded checks) so credentials are stored securely and can be managed.

---

## Running Locally (Windows PowerShell)

Open two terminals for server and client.

1. Install dependencies

```powershell
cd d:\To-Do_List\server
npm install
cd ..\client
npm install
```

2. Start server

```powershell
cd d:\To-Do_List\server
npm start
```

Server runs on `http://localhost:3200` by default.

3. Start client (Vite)

```powershell
cd d:\To-Do_List\client
npm run dev
```

Open `http://localhost:5173` (Vite default) to use the app.

---

## Environment & Security Notes

- The MongoDB connection string is currently hard-coded in `server/dbcongif.js` for convenience. For production, move it into an environment variable.

Example change (recommended):

```js
// server/dbcongif.js
const url = process.env.MONGO_URL;
const dbName = process.env.MONGO_DB || "node-project";
```

Then create a `.env` (not committed) with `MONGO_URL`.

- JWT secret is currently the string `"Google"` in `server/index.js`. For production, replace with a secure random secret and store in `process.env.JWT_SECRET`.

- Cookies currently have `httpOnly: false` (to match earlier behavior). For production set `httpOnly: true`, `secure: true`, and configure SameSite as necessary.

---

## API Endpoints (summary)

Base: `http://localhost:3200`

Auth & Users:

- `POST /signup` — Create a new user. Body: `{ name, email, password }`. Returns `{ success, token, email, role }`.
- `POST /login` — Login. Body: `{ email, password }`. Returns `{ success, token, email, role }`. Admin credentials are recognized by the server (no DB entry needed).

Tasks:

- `POST /add-task` — Create new task. Protected. Body: `{ title, description, status }`. Server attaches `userEmail` from JWT.
- `POST /add-task` — Create new task. Protected. Body: `{ title, description }`. Server attaches `userEmail` from JWT and defaults the `status` to `pending` if omitted.
- `GET /tasks` — Get tasks. Protected. Admin gets all tasks; normal users get only their tasks.
- `GET /task/:id` — Get single task by id. Protected.
- `PUT /update-task` — Update task. Protected. Body: task object (must include `_id`).
- `PUT /update-status` — Quick update status. Protected. Body: `{ _id, status }`.
- `DELETE /delete/:id` — Delete a task by id. Protected.
- `DELETE /delete-multiple` — Delete multiple tasks. Protected. Body: array of `_id`s.

Admin-only:

- `GET /admin/users` — Get all users with their task counts. Protected, admin only.
- Note: the admin users list shows names and task counts but does not expose raw email addresses/IDs in the UI.
- `GET /admin/stats` — Global stats (total users, total tasks, completed/in-process/pending counts). Protected, admin only.

User-specific stats:

- `GET /user/stats` — Stats for the logged-in user (counts by status). Protected.

Notes:

- All protected endpoints require the auth cookie set by login/signup (server sets a cookie `token`). Client sends `credentials: 'include'` in fetch calls.

---

## GitHub: Create Repo & Push

I can't directly create GitHub repositories from here. Below are two simple options you can run locally in PowerShell to create a repository named `Mern-To-Do-app` and push the current code.

Option A — Using GitHub CLI (`gh`) (recommended if installed and authenticated):

```powershell
cd d:\To-Do_List
# Initialize git if you haven't
git init
git add .
git commit -m "Initial commit - To-Do app (client + server)"
# Create GitHub repo and push (public). You can change --public to --private
gh repo create Mern-To-Do-app --public --source=. --remote=origin --push
```

Option B — Manual (create repo on github.com and push):

1. On GitHub, create a new repository named `Mern-To-Do-app`.
2. Then run in PowerShell:

```powershell
cd d:\To-Do_List
git init
git add .
git commit -m "Initial commit - To-Do app (client + server)"
git remote add origin https://github.com/<your-username>/Mern-To-Do-app.git
git branch -M main
git push -u origin main
```

Replace `<your-username>` with your GitHub username.

If you want only `client` and `server` top-level folders in the repo (they already are), the above will push them as-is.

---

## Deployment Guidelines

- Server: Deploy to services like Render, Heroku, Fly, or a VPS. Ensure `MONGO_URL` and `JWT_SECRET` are set in environment variables. Use HTTPS to set secure cookies.
- Client: Build using `npm run build` in `client/`, then host the static site on Vercel, Netlify, or GitHub Pages (if you configure routing correctly).

---

## Next Steps & Improvements

- Move secrets to environment variables and secure JWT cookie (`httpOnly`, `secure`).
- Add password hashing (bcrypt) on signup and password comparison on login.
- Add validation on server routes (e.g., using Joi or express-validator).
- Add pagination and search for the admin users list.
- Add unit / integration tests.

---

## Troubleshooting

- If login/signup doesn't set a cookie, make sure you're using the client on `http://localhost:5173` and server on `http://localhost:3200` and that fetch calls set `credentials: 'include'` (already configured in the client code).
- If MongoDB connection fails, check your network and MongoDB Atlas IP whitelist / connection string.

---

If you'd like, I can:

- Generate a ready-to-run `.env.example` and update `server/dbcongif.js` to use environment variables.
- Replace the hard-coded admin check by creating a proper admin user (and optionally migrate to hashed passwords using `bcrypt`).
- Create a GitHub repository for you if you provide a personal access token (PAT) or authenticate the `gh` CLI here.

Let me know which push option you prefer and whether you want me to update the code to use environment variables for DB and JWT secret.
