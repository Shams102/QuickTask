# QuickTask

A full-stack MERN (MongoDB, Express, React, Node.js) task management dashboard designed for fast daily execution, priority tracking, and real-time progress visibility.

---

## 1. Project Overview & Problem Statement

### Overview
QuickTask is a single-workspace task management web application featuring a dark-themed SaaS dashboard built with React, Vite, and Tailwind CSS, backed by a RESTful Node.js/Express API and MongoDB persistence via Mongoose.

### Problem Statement
Individuals and small teams often struggle with two extremes in task tools:
- **Overly complex project suites** that introduce heavy setup, nested hierarchies, and friction for capturing everyday work.
- **Ephemeral notes or browser-only to-do lists** that lack persistence, priority visibility, structured filtering, and completion metrics.

QuickTask solves this by providing a focused, responsive interface where users can capture tasks with priority levels (`low`, `medium`, `high`), filter by completion status or priority, search across titles and descriptions, and track live completion statistics backed by a MongoDB database.

---

## 2. Features & Functionality

### Task Management (CRUD)
- **Create Tasks**: Add tasks via a modal dialog with a required title (1–120 characters), optional description (up to 1,000 characters), and priority selector (`low`, `medium`, `high`).
- **View Tasks**: Displays tasks sorted with pending items first, ordered newest to oldest (`completed: 1, createdAt: -1`).
- **Edit Tasks**: Update an existing task's title, description, or priority through the pre-populated edit modal.
- **Toggle Completion**: Mark tasks as completed or pending directly from each task card.
- **Delete Tasks**: Remove tasks with an inline two-step confirmation (`Delete` → `Confirm` / `Cancel`) to prevent accidental deletion.

### Filtering, Search & Live Statistics
- **Status Filtering**: Filter tasks by `All Tasks`, `Pending`, or `Completed` from both the sidebar navigation and the dashboard toolbar.
- **Priority Filtering**: Narrow tasks to `All Priorities`, `High`, `Medium`, or `Low`.
- **Debounced Search**: Case-insensitive search across task titles and descriptions (250 ms debounce).
- **Real-Time Statistics**: Displays collection-wide counts for **Total Tasks**, **Pending**, and **Completed** alongside a **Completion Rate** progress bar in the sidebar.

### UX & Reliability
- **Responsive Dark SaaS UI**: Fixed desktop sidebar (`lg`+), slide-over navigation drawer on smaller screens, priority color indicators, and keyboard-accessible modal (`Esc` to close).
- **State Handling**: Skeleton loading cards, per-card toggle/delete spinners, context-aware empty states, and actionable error banners with retry support.
- **Validation & Error Handling**: Client-side form validation paired with Express request validation middleware and Mongoose schema constraints.

---

## 3. MERN Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Database** | MongoDB + Mongoose (`^8.9.5`) | Document storage, schema validation, indexing, and queries |
| **Backend** | Node.js (ESM) + Express (`^4.21.2`) | REST API routing, middleware, and error handling |
| **Middleware & Config** | `cors` (`^2.8.5`), `dotenv` (`^16.4.7`) | Cross-origin access control and environment configuration |
| **Frontend** | React (`^18.3.1`) + Vite (`^6.0.7`) | Component-based UI and fast dev server / production bundler |
| **Styling & Icons** | Tailwind CSS (`^3.4.17`), `lucide-react` (`^0.469.0`) | Dark SaaS theme utilities and UI iconography |
| **HTTP Client** | Axios (`^1.7.9`) | API communication and response error normalization |

---

## 4. Project Folder Structure

```text
QuickTask/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                      # Express app, CORS, JSON parser, routes, error handlers
│       ├── server.js                   # Entry point: loads .env, connects DB, starts HTTP server
│       ├── config/
│       │   └── db.js                   # Mongoose connection setup using MONGODB_URI
│       ├── controllers/
│       │   └── taskController.js       # CRUD handlers, filtering, and collection stats
│       ├── middleware/
│       │   ├── errorHandler.js         # 404 handler and centralized Mongoose/Express error mapper
│       │   └── validateTask.js         # ObjectId and payload validation middleware
│       ├── models/
│       │   └── Task.js                 # Task Mongoose schema, priority enum, and index
│       └── routes/
│           └── taskRoutes.js           # /api/tasks route definitions
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js                  # Vite dev server and /api proxy to port 5000
    └── src/
        ├── App.jsx                     # Main dashboard layout, state management, and filters
        ├── index.css                   # Tailwind base directives and dark scrollbar styling
        ├── main.jsx                    # React root mount
        ├── api/
        │   └── taskApi.js              # Axios instance, error interceptor, and task API functions
        ├── components/
        │   ├── EmptyState.jsx          # Contextual empty state views
        │   ├── Sidebar.jsx             # Navigation views, priority filter, completion bar
        │   ├── StatsGrid.jsx           # Total, Pending, and Completed KPI cards
        │   ├── TaskCard.jsx            # Task card with toggle, edit, and inline delete confirm
        │   └── TaskModal.jsx           # Create and edit task modal form
        └── constants/
            └── taskConstants.js        # Priority badge styles and status filter definitions
```

---

## 5. Architecture & Data Flow

QuickTask separates the presentation layer (`frontend/`) from the persistence and business logic layer (`backend/`) using a clean client–server REST architecture:

```text
┌───────────────────────────────┐        Axios (JSON / HTTP)       ┌─────────────────────────────────┐
│     React + Vite Frontend     │ ───────────────────────────────▶ │      Express REST API           │
│                               │   VITE_API_BASE_URL or /api      │                                 │
│  App.jsx ──▶ taskApi.js       │ ◀─────────────────────────────── │  app.js ──▶ taskRoutes.js       │
│  Sidebar / StatsGrid / Modal  │     { tasks, stats } / { task }  │    ├── validateTask.js          │
└───────────────────────────────┘                                  │    ├── taskController.js        │
                                                                   │    └── errorHandler.js          │
                                                                   └───────────────┬─────────────────┘
                                                                                   │ Mongoose ODM
                                                                                   ▼
                                                                   ┌─────────────────────────────────┐
                                                                   │            MongoDB              │
                                                                   │       Collection: tasks         │
                                                                   └─────────────────────────────────┘
```

### Request Lifecycle
1. **User Action**: The user opens the dashboard, changes a filter, searches, creates/edits a task in `TaskModal`, toggles completion, or deletes a task in `TaskCard`.
2. **API Client (`frontend/src/api/taskApi.js`)**: Axios sends an HTTP request to `VITE_API_BASE_URL` (or `/api`, which Vite proxies to `http://localhost:5000` during local development). A response interceptor normalizes backend error messages.
3. **Express Pipeline (`backend/src/app.js` & `taskRoutes.js`)**:
   - `cors` verifies the request origin against `CLIENT_ORIGIN`.
   - `express.json({ limit: '1mb' })` parses JSON payloads.
   - Validation middleware (`validateObjectId`, `validateCreateTask`, `validateUpdateTask`) rejects malformed IDs or invalid fields with `400 Bad Request` before reaching controllers.
4. **Controller & Database (`taskController.js` & `Task.js`)**:
   - Controllers execute Mongoose operations against MongoDB and recompute collection-wide `stats` (`total`, `pending`, `completed`) using `Task.countDocuments()`.
   - Responses return both the updated task/list and fresh `stats` so dashboard counters stay synchronized with filtered views.

---

## 6. MongoDB Setup Instructions

You can run QuickTask using either a **local MongoDB instance** or **MongoDB Atlas**.

### Option A: Local MongoDB Community Server
1. Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) for your OS.
2. Start the MongoDB service (`mongod`) so it listens on the default port `27017`.
3. Use the local connection string in `backend/.env`:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/quicktask
   ```
   MongoDB will create the `quicktask` database automatically when the first task is inserted.

### Option B: MongoDB Atlas (Cloud)
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and allow your IP address in **Network Access**.
3. Copy the driver connection string and set `MONGODB_URI` in `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/quicktask?retryWrites=true&w=majority
   ```
   *(Replace `<username>`, `<password>`, and `<cluster-url>` with your own values. Never commit `.env` files to version control.)*

---

## 7. Installation & Execution Instructions

### Prerequisites
- **Node.js** v20+ (required for `node --watch` used in the backend `dev` script)
- **npm**
- A running **MongoDB** instance (local or Atlas)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd QuickTask
```

### 2. Backend Setup & Run
```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:
- **macOS / Linux**:
  ```bash
  cp .env.example .env
  ```
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item .env.example .env
  ```

Update `MONGODB_URI` in `backend/.env` if needed, then start the backend server:
```bash
# Development mode (auto-reloads on file changes via node --watch)
npm run dev

# Production mode
npm start
```
The API server starts on `http://localhost:5000` (or the port specified in `PORT`).

### 3. Frontend Setup & Run
Open a new terminal window:
```bash
cd frontend
npm install
```

*(Optional)* Create `frontend/.env` from `frontend/.env.example` if your backend runs on a non-default URL:
- **macOS / Linux**:
  ```bash
  cp .env.example .env
  ```
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item .env.example .env
  ```

Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Additional Frontend Scripts
```bash
# Build production bundle to frontend/dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## 8. Environment Variables

### Backend (`backend/.env`)

Reference template: [`backend/.env.example`](backend/.env.example)

| Variable | Required | Example Value | Description |
| --- | --- | --- | --- |
| `PORT` | No (defaults to `5000`) | `5000` | Port the Express HTTP server listens on |
| `MONGODB_URI` | **Yes** | `mongodb://127.0.0.1:27017/quicktask` | MongoDB connection string used by Mongoose |
| `CLIENT_ORIGIN` | No (defaults to `http://localhost:5173`) | `http://localhost:5173` | Comma-separated list of allowed CORS origins |

### Frontend (`frontend/.env`)

Reference template: [`frontend/.env.example`](frontend/.env.example)

| Variable | Required | Example Value | Description |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | No (defaults to `/api`) | `http://localhost:5000/api` | Base URL for Axios API requests. When omitted in dev, Vite proxies `/api` to `http://localhost:5000` |

> **Security Note:** `.env` is ignored via `.gitignore`. Never commit real database credentials or secrets into the repository.

---

## 9. API Endpoint Documentation

Base URL: `http://localhost:5000/api`

### Health Check

#### `GET /api/health`
Verifies that the Express API server is running.

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "service": "quicktask-api"
}
```

---

### Tasks (`/api/tasks`)

#### `GET /api/tasks`
Retrieves tasks matching optional query filters, sorted by `completed` ascending and `createdAt` descending, along with collection-wide task statistics.

**Query Parameters**
| Parameter | Values | Default | Description |
| --- | --- | --- | --- |
| `status` | `all`, `pending`, `completed` | `all` | Filter tasks by completion status |
| `priority` | `all`, `low`, `medium`, `high` | — | Filter tasks by priority |
| `search` | string | — | Case-insensitive regex match against `title` and `description` |

**Response (`200 OK`)**
```json
{
  "tasks": [
    {
      "_id": "675a1c2e9f1b2c001234abcd",
      "title": "Finalize API documentation",
      "description": "Verify route schemas and status codes",
      "priority": "high",
      "completed": false,
      "createdAt": "2026-12-12T10:00:00.000Z",
      "updatedAt": "2026-12-12T10:00:00.000Z"
    }
  ],
  "stats": {
    "total": 1,
    "completed": 0,
    "pending": 1
  }
}
```
- Returns `400 Bad Request` if `status` or `priority` contains an unsupported value.

---

#### `GET /api/tasks/:id`
Retrieves a single task by its MongoDB ObjectId.

**Response (`200 OK`)**
```json
{
  "task": {
    "_id": "675a1c2e9f1b2c001234abcd",
    "title": "Finalize API documentation",
    "description": "Verify route schemas and status codes",
    "priority": "high",
    "completed": false,
    "createdAt": "2026-12-12T10:00:00.000Z",
    "updatedAt": "2026-12-12T10:00:00.000Z"
  }
}
```
- Returns `400 Bad Request` if `:id` is not a valid ObjectId.
- Returns `404 Not Found` if no task matches `:id`.

---

#### `POST /api/tasks`
Creates a new task and returns the created document alongside updated statistics.

**Request Body**
| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `title` | string | **Yes** | Non-empty after trim, max 120 characters |
| `description` | string | No | Defaults to `""`, max 1,000 characters |
| `priority` | string | No | `low`, `medium`, or `high` (defaults to `medium`) |

**Example Request**
```json
{
  "title": "Configure MongoDB Atlas",
  "description": "Set up connection string in backend/.env",
  "priority": "high"
}
```

**Response (`201 Created`)**
```json
{
  "task": {
    "_id": "675a1c2e9f1b2c001234abcd",
    "title": "Configure MongoDB Atlas",
    "description": "Set up connection string in backend/.env",
    "priority": "high",
    "completed": false,
    "createdAt": "2026-12-12T10:05:00.000Z",
    "updatedAt": "2026-12-12T10:05:00.000Z"
  },
  "stats": {
    "total": 1,
    "completed": 0,
    "pending": 1
  }
}
```
- Returns `400 Bad Request` with `{ "message": "...", "errors": { ... } }` on validation failure.

---

#### `PUT /api/tasks/:id` and `PATCH /api/tasks/:id`
Updates one or more fields (`title`, `description`, `priority`, `completed`) on an existing task.

**Request Body** *(at least one updatable field required)*
```json
{
  "title": "Configure MongoDB Atlas",
  "description": "Verified connection and indexes",
  "priority": "medium",
  "completed": true
}
```

**Response (`200 OK`)**
```json
{
  "task": { "...": "updated task document" },
  "stats": {
    "total": 1,
    "completed": 1,
    "pending": 0
  }
}
```
- Returns `400 Bad Request` if `:id` is invalid, no updatable fields are provided, or field validation fails.
- Returns `404 Not Found` if the task does not exist.

---

#### `PATCH /api/tasks/:id/toggle`
Toggles the `completed` boolean of a task and returns the updated task and statistics.

**Response (`200 OK`)**
```json
{
  "task": { "...": "task with toggled completed state" },
  "stats": {
    "total": 1,
    "completed": 1,
    "pending": 0
  }
}
```
- Returns `400 Bad Request` for an invalid ObjectId or `404 Not Found` if the task does not exist.

---

#### `DELETE /api/tasks/:id`
Deletes a task by ID and returns updated statistics.

**Response (`200 OK`)**
```json
{
  "message": "Task deleted successfully.",
  "id": "675a1c2e9f1b2c001234abcd",
  "stats": {
    "total": 0,
    "completed": 0,
    "pending": 0
  }
}
```
- Returns `400 Bad Request` for an invalid ObjectId or `404 Not Found` if the task does not exist.

---

### Error Responses
Undefined routes return `404 Not Found` (`{ "message": "Route not found: <METHOD> <URL>" }`). Malformed JSON payloads and Mongoose validation/cast errors return `400 Bad Request`. Unhandled server errors return `500 Internal Server Error`.

---

## 10. Testing Instructions

No automated unit or end-to-end test framework (such as Jest, Vitest, or Playwright) is currently configured in `backend/package.json` or `frontend/package.json`. You can verify the application using the checks below.

### 1. Frontend Production Build Check
Verify that all React components, Tailwind styles, and Vite bundling compile without errors:
```bash
cd frontend
npm run build
```

### 2. Backend Syntax Check
Verify JavaScript syntax across all backend modules:
```bash
cd backend
node --check src/server.js src/app.js src/config/db.js src/models/Task.js src/controllers/taskController.js src/middleware/validateTask.js src/middleware/errorHandler.js src/routes/taskRoutes.js
```

### 3. Manual API Smoke Testing
With MongoDB running and the backend started (`cd backend && npm run dev`):

```bash
# Health check
curl http://localhost:5000/api/health

# Create a task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Test task","description":"Verify MongoDB persistence","priority":"high"}'

# List all tasks and stats
curl http://localhost:5000/api/tasks

# Toggle completion (replace <TASK_ID> with the _id returned above)
curl -X PATCH http://localhost:5000/api/tasks/<TASK_ID>/toggle

# Delete the task
curl -X DELETE http://localhost:5000/api/tasks/<TASK_ID>
```

### 4. End-to-End UI Verification
1. Start both `backend` (`npm run dev`) and `frontend` (`npm run dev`).
2. Open `http://localhost:5173` and verify creating, editing, toggling, filtering (`All Tasks`, `Pending`, `Completed`, priority filters), searching, and deleting tasks.
3. Refresh the browser page to confirm tasks and statistics persist in MongoDB.

---

## 11. Screenshots

### Desktop Dashboard
![QuickTask Dashboard](docs/screenshots/dashboard-overview.png)

### Task Creation Modal
![Create Task Modal](docs/screenshots/task-modal.png)

### Mobile Responsive View
![QuickTask Mobile View](docs/screenshots/mobile-view.png)

---

## 12. AI Development Experience – Code0

CodeZero was used throughout the development and improvement of QuickTask to understand the existing codebase, review API implementation, improve backend reliability, and validate functionality.

Development Activities

Codebase Understanding: Used CodeZero to analyze the MERN architecture, understand the frontend and backend folder structures, and trace the task creation request lifecycle from React through Express and MongoDB.

API Review: Used CodeZero to review CRUD endpoints and identify potential issues involving request validation, query parameters, error handling, and inconsistent API responses.

Backend Improvements: Used CodeZero to implement stricter request-body validation, reject unknown fields, improve defensive handling of malformed requests, normalize query filters, and standardize error responses.

Automated Testing: Used CodeZero to create backend API tests covering CRUD operations, validation, filtering, error handling, and edge cases. The resulting test suite passed all 30 tests.

Experience

CodeZero helped accelerate codebase understanding, identify implementation gaps, and improve backend reliability. Its suggestions were reviewed before implementation, and the resulting changes were verified through automated testing.

This section will document the AI-assisted development workflow, prompt iteration, architectural decisions, debugging observations, and lessons learned while building QuickTask with Code0.
