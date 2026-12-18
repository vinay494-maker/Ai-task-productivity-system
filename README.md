# AI-Powered Task & Productivity Management System (TaskFlow AI)

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to help users organize daily tasks, monitor deadlines, track productivity metrics, and leverage AI-assisted task planning.

> **Live Demo:** [https://ai-task-productivity-sysytem.vercel.app](https://ai-task-productivity-sysytem.vercel.app)  
> **Backend API Health Check:** [https://taskflow-ai-api-6flm.onrender.com/api/health](https://taskflow-ai-api-6flm.onrender.com/api/health)  
> **Organization Reference:** Developed as a technical assignment with reference to [SyncSaS Technologies on GitHub](https://github.com/SyncSas).

---

## 1. Project Overview

**TaskFlow AI** is a SaaS-style task and productivity management platform with secure JWT authentication, user-isolated task storage in MongoDB, an analytics dashboard, and an integrated AI Productivity Assistant powered by the Google Gemini API (with a transparent, documented Mock AI Service fallback when no API key is configured).

---

## 2. Project Objectives

- Build a realistic, production-structured full-stack MERN application using clean, maintainable JavaScript.
- Implement secure user registration, login, password hashing, and protected user-specific routes.
- Provide complete CRUD operations for tasks along with search, filtering, sorting, and deadline tracking.
- Compute real-time dashboard statistics including completion percentage, overdue tasks, upcoming deadlines, and category/priority breakdowns.
- Integrate an AI Assistant capable of generating task descriptions, breaking large tasks into manageable steps, and providing productivity suggestions based on actual user task data.

---

## 3. Features

### Authentication & Account Management
- User registration and login with validation and error feedback.
- Password hashing using `bcryptjs` and stateless authentication via JSON Web Tokens (`jsonwebtoken`).
- Protected frontend routes and backend endpoints ensuring users can only view and modify their own tasks.
- Profile & Settings page to update name/email and change password.

### Task Management (CRUD)
- Create, view, edit, and delete tasks with confirmation modal before deletion.
- Set title, description, priority (`Low`, `Medium`, `High`), status (`Pending`, `In Progress`, `Completed`), category, and deadline.
- Search by title or description, filter by status and priority, and sort by deadline or creation date.
- Quick inline status selector and overdue indicators.

### Productivity Dashboard
- Summary cards for Total, Completed, Pending, In Progress, and Overdue tasks.
- Overall task completion percentage progress bar.
- Recent Tasks and Upcoming Deadlines panels.
- Productivity Statistics broken down by Priority and Category.

### AI Assistant
- **Task Description Generator:** Creates structured task descriptions from a title, category, and priority (available both on the AI Assistant page and directly inside the Task Form).
- **Task Breakdown:** Splits large goals (e.g., *"Build a Portfolio Website"*) into sequential actionable steps.
- **Productivity Suggestions:** Analyzes the logged-in user's pending, overdue, and completed tasks from MongoDB to provide actionable recommendations.
- **Transparent Provider Mode:** Clearly displays whether responses come from the **Google Gemini API** or the built-in **Mock AI Service**.

---

## 4. Technologies Used

### Frontend
- React.js (Vite)
- JavaScript (ES6+)
- HTML5 & CSS3 (Responsive SaaS layout)
- Axios
- React Router DOM
- Lucide React Icons

### Backend
- Node.js
- Express.js
- MongoDB & Mongoose
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- `dotenv` & `cors`

### AI Integration
- Google Gemini API (`generateContent` REST endpoint)
- Documented rule-based Mock AI Service fallback (`server/services/aiService.js`)

---

## 5. Project Folder Structure

```text
ai-task-productivity-system/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── ConfirmModal.jsx
│       │   ├── Layout.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── StatCard.jsx
│       │   ├── StatusBadge.jsx
│       │   └── TaskForm.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── AIAssistantPage.jsx
│       │   ├── CreateTaskPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── EditTaskPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── MyTasksPage.jsx
│       │   ├── ProfilePage.jsx
│       │   └── RegisterPage.jsx
│       ├── services/
│       │   └── api.js
│       └── utils/
│           └── dateUtils.js
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── aiController.js
    │   ├── authController.js
    │   ├── dashboardController.js
    │   └── taskController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   └── errorMiddleware.js
    ├── models/
    │   ├── Task.js
    │   └── User.js
    ├── routes/
    │   ├── aiRoutes.js
    │   ├── authRoutes.js
    │   ├── dashboardRoutes.js
    │   └── taskRoutes.js
    └── services/
        ├── aiService.js
        └── taskService.js
```

---

## 6. Installation Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- npm
- MongoDB (local MongoDB Community Server or MongoDB Atlas connection string)

### Step 1: Clone or Open the Project
```bash
cd ai-task-productivity-system
```

### Step 2: Install Backend Dependencies & Configure `.env`
```bash
cd server
npm install
```
Create `server/.env` from `server/.env.example`:
```bash
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Update `MONGO_URI` and `JWT_SECRET` in `server/.env`.

### Step 3: Install Frontend Dependencies & Configure `.env`
```bash
cd ../client
npm install
```
Optionally create `client/.env` from `client/.env.example` (by default Vite proxies `/api` to `http://localhost:5000`).

### Step 4: Run the Application
In terminal 1 (Backend):
```bash
cd server
npm run dev
```

In terminal 2 (Frontend):
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 7. Environment Variable Configuration

### Backend (`server/.env.example`)
| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/ai_task_manager` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `replace_with_a_strong_random_secret_key` |
| `CLIENT_URL` | Allowed CORS frontend origin(s) | `http://localhost:5173` |
| `GEMINI_API_KEY` | Optional Google Gemini API key (leave empty for Mock AI Service) | `""` |
| `GEMINI_MODEL` | Gemini model ID when key is provided | `gemini-2.0-flash` |

### Frontend (`client/.env.example`)
| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend API base URL | `/api` |

> **Security Note:** Never commit `.env` files or real API keys/secrets to GitHub.

---

## 8. API Documentation

All protected endpoints require header:
`Authorization: Bearer <your_jwt_token>`

### Authentication Routes (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get logged-in user profile |
| `PUT` | `/api/auth/profile` | Private | Update user name and email |
| `PUT` | `/api/auth/password` | Private | Change user password |

### Task Routes (`/api/tasks`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Private | List user tasks (`search`, `status`, `priority`, `category`, `sortBy`) |
| `GET` | `/api/tasks/:id` | Private | Get a single task owned by the user |
| `POST` | `/api/tasks` | Private | Create a new task |
| `PUT` | `/api/tasks/:id` | Private | Update an existing task |
| `DELETE` | `/api/tasks/:id` | Private | Delete a task |

### Dashboard Routes (`/api/dashboard`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Private | Get task counts, completion %, priority/category stats, recent tasks, and upcoming deadlines |

### AI Assistant Routes (`/api/ai`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/ai/status` | Private | Check active AI provider (`gemini` or `mock`) |
| `POST` | `/api/ai/generate-description` | Private | Generate description from `{ title, category, priority }` |
| `POST` | `/api/ai/breakdown` | Private | Break down `{ title, context }` into sequential steps |
| `POST` | `/api/ai/suggestions` | Private | Generate productivity suggestions from the user's MongoDB task stats |

### Health Check
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verify backend server status |

---

## 9. Database Schema

### Users Collection (`User`)
| Field | Type | Constraints |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–60 chars |
| `email` | String | Required, unique, lowercase, valid email |
| `password` | String | Required, min 6 chars, hashed via `bcryptjs`, excluded from default queries |
| `createdAt` | Date | Default `Date.now` |

### Tasks Collection (`Task`)
| Field | Type | Constraints |
| --- | --- | --- |
| `title` | String | Required, trimmed, max 150 chars |
| `description` | String | Optional, trimmed, max 2000 chars |
| `priority` | String | Enum: `Low`, `Medium`, `High` (default `Medium`) |
| `status` | String | Enum: `Pending`, `In Progress`, `Completed` (default `Pending`) |
| `category` | String | Trimmed, default `General` |
| `deadline` | Date | Optional (`null` if unset) |
| `userId` | ObjectId | Ref `User`, required, indexed |
| `createdAt` | Date | Auto-generated timestamp |
| `updatedAt` | Date | Auto-generated timestamp |

---

## 10. Application Architecture

```text
[React Client (Vite)]
   │  Axios + JWT Bearer Token
   ▼
[Express.js REST API]
   ├── authMiddleware (JWT verification & user attachment)
   ├── Controllers (request validation & HTTP responses)
   ├── Services
   │     ├── taskService (overdue calculation & dashboard metrics)
   │     └── aiService (Google Gemini API + documented Mock AI fallback)
   ├── errorMiddleware (404 & centralized error formatting)
   ▼
[MongoDB via Mongoose]
   ├── users collection
   └── tasks collection (linked via userId ObjectId)
```

---

## 11. Screenshots

### Login Page
![Login Page](docs/screenshots/Screenshot%20(20).png)

### Main Dashboard
![Main Dashboard](docs/screenshots/Screenshot%20(21).png)

### My Tasks (Search, Filter, Overdue & Status Management)
![My Tasks Page](docs/screenshots/Screenshot%20(22).png)

### AI Productivity Assistant — Description Generator & Task Breakdown
![AI Assistant Generator and Breakdown](docs/screenshots/Screenshot%20(23).png)

### AI Productivity Assistant — Personalized Suggestions
![AI Assistant Suggestions](docs/screenshots/Screenshot%20(24).png)

---

## 12. Future Improvements

- Task subtasks / interactive checklist items inside each task.
- Email or browser push reminders for upcoming deadlines.
- Drag-and-drop Kanban board view alongside the list view.
- CSV / PDF productivity report export.
- Automated unit and integration tests using Jest / Supertest and React Testing Library.

---

## 13. AI Tools and External APIs Used

- **Google Gemini API (`gemini-2.0-flash`):** Used via REST (`generateContent`) when `GEMINI_API_KEY` is configured in `server/.env` to generate task descriptions, task breakdowns, and personalized productivity suggestions.
- **Mock AI Service (`server/services/aiService.js`):** Built-in deterministic rule-based fallback used whenever `GEMINI_API_KEY` is omitted or unavailable. The API and UI explicitly label responses with the active provider (`Google Gemini API` vs. `Mock AI Service`).
- **SyncSaS Technologies GitHub Organization:** [https://github.com/SyncSas](https://github.com/SyncSas)
