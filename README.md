# QuickTask

A full-stack MERN (MongoDB, Express, React, Node.js) task management dashboard built with Vite, Tailwind CSS, Mongoose, and Axios.

## Features

- **Dark SaaS Dashboard**: Responsive layout with collapsible sidebar navigation, task statistics cards, priority badges, and search/status/priority filtering.
- **Full CRUD & Completion Tracking**: Create, edit, delete, and toggle completion status of tasks persisted in MongoDB.
- **Live Statistics**: Always-accurate counts for Total, Pending, and Completed tasks plus completion rate progress bar.
- **Validation & Error Handling**: Backend Express input validation middleware, Mongoose schema validation, proper HTTP status codes, and clear UI loading, empty, and error states.

## Project Structure

```text
QuickTask/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── taskController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validateTask.js
│   │   ├── models/
│   │   │   └── Task.js
│   │   ├── routes/
│   │   │   └── taskRoutes.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── taskApi.js
│   │   ├── components/
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatsGrid.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   └── TaskModal.jsx
│   │   ├── constants/
│   │   │   └── taskConstants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

## Prerequisites

- **Node.js** (v18+ or v20+ recommended)
- **npm**
- **MongoDB** (local MongoDB Community Server or a MongoDB Atlas connection string)

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/quicktask
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend server:

```bash
# Development mode (auto-reloads on file changes)
npm run dev

# Production mode
npm start
```

The API will run at `http://localhost:5000`.

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
```

Optionally create a `.env` file in `frontend/` based on `frontend/.env.example` (Vite also proxies `/api` to `http://localhost:5000` in development by default):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Building Frontend for Production

```bash
cd frontend
npm run build
```

## REST API Endpoints

Base URL: `/api/tasks`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/tasks` | List tasks (`?status=all\|pending\|completed`, `?priority=low\|medium\|high`, `?search=...`) + stats |
| `GET` | `/api/tasks/:id` | Get a single task by ID |
| `POST` | `/api/tasks` | Create a new task (`title`, `description`, `priority`) |
| `PUT` / `PATCH` | `/api/tasks/:id` | Update a task |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle task `completed` state |
| `DELETE` | `/api/tasks/:id` | Delete a task |

