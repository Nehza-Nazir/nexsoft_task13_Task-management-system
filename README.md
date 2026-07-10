# TaskFlow — Full-Stack Task Management System

A complete, production-style task management platform: JWT authentication, role-based
access control (Admin / Manager / Member), a drag-and-drop Kanban board, team
collaboration (comments + activity log), and a polished light/dark UI.

---

## ✨ Features

- **Authentication** — signup / login with hashed passwords (bcrypt) and JWT sessions.
  The very first account created automatically becomes the workspace **Admin**.
- **Role management** — `admin`, `manager`, `member` roles. Admins can promote/demote
  users and remove them from the workspace, from the **Members & Roles** page.
- **Task CRUD** — create, read, update, delete tasks with title, description, status,
  priority, due date, team, and assignee.
- **Status & priority system** — 4 statuses (`To Do → In Progress → In Review → Done`)
  and 4 priority levels (`Low, Medium, High, Urgent`), with a drag-and-drop Kanban board.
- **Team collaboration** — create teams, add/remove members, assign tasks to a team,
  per-task comment threads, and an automatic activity log (who changed what, and when).
- **Dashboard** — live stats: total tasks, tasks assigned to you, overdue tasks, and
  completion rate.
- **Light & dark mode** — a true dual-theme UI (blue / white / black / gray palette)
  that remembers your preference.
- **Responsive** — works on desktop, tablet, and mobile (collapsible sidebar).

---

## 🧱 Tech stack

| Layer     | Technology                                                   |
|-----------|---------------------------------------------------------------|
| Frontend  | React 18 + Vite, React Router, Tailwind CSS, lucide-react     |
| Backend   | Node.js + Express                                              |
| Database  | **SQLite** (via `better-sqlite3`) — a real embedded SQL database, no server/install needed, used here instead of MongoDB |
| Auth      | JWT (`jsonwebtoken`) + `bcryptjs` password hashing              |

Why SQLite instead of MongoDB? It's a genuine relational database (not a mock), needs
zero external setup (no MongoDB Atlas, no connection strings), and the whole database
lives in a single file (`backend/data/taskflow.db`) — perfect for running the project
instantly on any PC.

---

## 📁 Project structure

```
taskflow/
├── backend/
│   ├── db/database.js       # SQLite schema + connection
│   ├── middleware/auth.js   # JWT auth + role-guard middleware
│   ├── routes/               # auth, users, teams, tasks
│   ├── server.js             # Express app entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js          # API client (auto-attaches JWT)
    │   ├── context/              # AuthContext, ThemeContext
    │   ├── components/           # Sidebar, Topbar, TaskCard, TaskModal, etc.
    │   ├── pages/                # Login, Signup, Dashboard, Board, Teams, Admin, Profile
    │   └── App.jsx
    ├── .env.example
    └── package.json
```

---

## 🚀 Run it on your PC

### Prerequisites
- **Node.js 18 or newer** — check with `node -v`. Download from https://nodejs.org if needed.
- npm (comes with Node.js).

### 1. Unzip the project
Extract the zip anywhere, e.g. `Desktop/taskflow`.

### 2. Start the backend

```bash
cd taskflow/backend
npm install
copy .env.example .env      # Windows (PowerShell/cmd)
# or: cp .env.example .env  # macOS/Linux

npm start
```

You should see:
```
✅ TaskFlow API running at http://localhost:5000
```
This also creates `backend/data/taskflow.db` automatically on first run — no manual
database setup required.

> Open a **second terminal** for the next step — keep this one running.

### 3. Start the frontend

```bash
cd taskflow/frontend
npm install
copy .env.example .env      # Windows
# or: cp .env.example .env  # macOS/Linux

npm run dev
```

You should see a local URL, typically:
```
➜  Local:   http://localhost:5173/
```

### 4. Open the app
Visit **http://localhost:5173** in your browser.

- Sign up with your name, email, and a password (6+ characters).
- **The first person to sign up becomes the Admin** — create a real account first.
- Sign up a couple more test accounts to try team collaboration and roles.

### Stopping the servers
Press `Ctrl + C` in each terminal window.

---

## 🔑 Roles at a glance

| Role      | Can do                                                                 |
|-----------|--------------------------------------------------------------------------|
| **Admin**   | Everything — manage all users' roles, create/delete teams, all task actions |
| **Manager** | Create/delete teams, manage team membership, full task CRUD               |
| **Member**  | Create tasks, edit/comment on any task, delete only tasks they created    |

Change any user's role from **Members & Roles** in the sidebar (visible to Admins only).

---

## 🛠️ Building for production

**Backend:** runs as-is with `npm start` (point `CLIENT_URL` in `.env` at your deployed
frontend origin for CORS).

**Frontend:**
```bash
cd frontend
npm run build
```
This outputs static files to `frontend/dist/` — deployable to any static host
(Vercel, Netlify, Cloudflare Pages, GitHub Pages, etc.). Set `VITE_API_URL` in
`frontend/.env` to your backend's deployed URL before building.

### Deploying online (suggested free-tier path)
1. **Backend** → deploy `backend/` to Render, Railway, or Fly.io as a Node web service.
   Set the `JWT_SECRET`, `PORT`, and `CLIENT_URL` environment variables there.
2. **Frontend** → deploy `frontend/` to Vercel or Netlify. Set `VITE_API_URL` to your
   backend's public URL, then trigger a build.
3. Update the backend's `CLIENT_URL` env var to your frontend's live URL so CORS allows it.

---

## 🧩 API overview

| Method | Endpoint                        | Description                       |
|--------|----------------------------------|------------------------------------|
| POST   | `/api/auth/register`             | Create account                     |
| POST   | `/api/auth/login`                 | Log in, get JWT                    |
| GET    | `/api/auth/me`                    | Current user                       |
| GET    | `/api/users`                       | List all users                     |
| PATCH  | `/api/users/:id/role`              | Change a user's role (admin only)  |
| DELETE | `/api/users/:id`                   | Remove a user (admin only)         |
| GET    | `/api/teams`                       | List teams + members               |
| POST   | `/api/teams`                       | Create team                        |
| POST   | `/api/teams/:id/members`           | Add member                         |
| DELETE | `/api/teams/:id/members/:userId`   | Remove member                      |
| GET    | `/api/tasks`                       | List tasks (filterable)            |
| GET    | `/api/tasks/stats`                  | Dashboard stats                    |
| POST   | `/api/tasks`                        | Create task                        |
| PATCH  | `/api/tasks/:id`                    | Update task                        |
| DELETE | `/api/tasks/:id`                    | Delete task                        |
| POST   | `/api/tasks/:id/comments`           | Add a comment                      |

All routes except `register`/`login` require an `Authorization: Bearer <token>` header.

---

## 🐛 Troubleshooting

- **"Port already in use"** — another process is using 5000 or 5173. Stop it or change
  `PORT` in `backend/.env` (and `VITE_API_URL` accordingly).
- **`better-sqlite3` fails to install** — it compiles a small native module on install.
  Make sure you have a recent Node.js version; on Windows this usually works out of the
  box with Node 18+. If it still fails, run `npm install --verbose` and check the error.
- **CORS errors in the browser console** — confirm `backend/.env`'s `CLIENT_URL` matches
  the URL your frontend is actually running on.
