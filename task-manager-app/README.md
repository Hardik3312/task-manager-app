# TaskFlow — Industry-Level Task Manager

A full-stack, production-ready task management application built with React, Node.js, Express, MongoDB, Socket.io, and Tailwind CSS.

---

## ✨ Features

- 🔐 JWT authentication with refresh & auto-logout
- ⚡ Real-time updates via Socket.io
- 📊 Dashboard analytics with charts
- 🎯 Priority, status, category filtering
- 🔍 Full-text search with debounce
- ✅ Subtasks with progress tracking
- ⭐ Star/favourite tasks
- 🌙 Dark-first, fully responsive design
- 🛡️ Rate limiting, helmet, input validation
- 🏗️ Clean architecture (services, controllers, middleware)

---

## 📁 Tech Stack

| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS v3    |
| Routing   | React Router v6                    |
| State     | Context API + custom hooks         |
| HTTP      | Axios with interceptors            |
| Realtime  | Socket.io client                   |
| Backend   | Node.js, Express 4                 |
| Database  | MongoDB + Mongoose                 |
| Auth      | JWT + bcryptjs                     |
| Security  | Helmet, CORS, express-rate-limit   |
| Validation| express-validator                  |

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js >= 18
- MongoDB running locally (or MongoDB Atlas URI)
- Git

---

### Step 1 — Clone and navigate

```bash
git clone <your-repo-url> task-manager-app
cd task-manager-app
```

---

### Step 2 — Configure environment variables

```bash
# Copy the example env (already provided at root)
cp .env .env.local

# Edit values as needed:
# MONGO_URI — your MongoDB connection string
# JWT_SECRET — a long random string (use: openssl rand -hex 32)
# CLIENT_URL — your frontend URL (default: http://localhost:5173)
```

Or create `/task-manager-app/.env` manually:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

---

### Step 3 — Install server dependencies

```bash
cd server
npm install
```

---

### Step 4 — Install client dependencies

```bash
cd ../client
npm install
```

---

### Step 5 — Run development servers

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# Server starts at http://localhost:5000
# API health: http://localhost:5000/api/health
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# App starts at http://localhost:5173
```

---

## 📦 All Commands Reference

### Server commands

```bash
cd server

npm run dev       # Start with nodemon (hot reload)
npm start         # Start in production mode
npm test          # Run tests (if configured)
```

### Client commands

```bash
cd client

npm run dev       # Start Vite dev server (http://localhost:5173)
npm run build     # Build for production → dist/
npm run preview   # Preview production build locally
npm run lint      # ESLint check
```

---

## 🗄️ MongoDB Setup

### Option A: Local MongoDB

```bash
# macOS (Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Ubuntu/Debian
sudo apt-get install -y mongodb
sudo systemctl start mongod

# Windows — download from https://www.mongodb.com/try/download/community
```

Verify: `mongosh` → should connect to `mongodb://localhost:27017`

### Option B: MongoDB Atlas (Cloud — free tier)

1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get your connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/taskmanager
   ```
4. Paste it as `MONGO_URI` in `.env`

---

## 📡 API Endpoints

### Auth
```
POST   /api/auth/register       # Register new user
POST   /api/auth/login          # Login
GET    /api/auth/me             # Get current user (protected)
PUT    /api/auth/profile        # Update profile (protected)
PUT    /api/auth/password       # Change password (protected)
```

### Tasks (all protected)
```
GET    /api/tasks               # List tasks (filter, sort, paginate)
GET    /api/tasks/stats         # Dashboard statistics
GET    /api/tasks/:id           # Get single task
POST   /api/tasks               # Create task
PUT    /api/tasks/:id           # Update task
DELETE /api/tasks/:id           # Delete task
PATCH  /api/tasks/:id/star      # Toggle star
PATCH  /api/tasks/:id/subtasks/:subtaskId  # Update subtask
PATCH  /api/tasks/bulk          # Bulk update tasks
```

### Query parameters for GET /api/tasks
```
status     — todo | in-progress | completed | archived
priority   — low | medium | high | urgent
category   — work | personal | shopping | health | finance | other
search     — full-text search (title, description, tags)
sort       — newest | oldest | due-asc | due-desc | priority | title
page       — page number (default: 1)
limit      — results per page (default: 20)
```

---

## 🏗️ Production Build

```bash
# Build frontend
cd client
npm run build
# Output → client/dist/

# Serve with Node (example using serve)
npx serve dist

# Or configure Express to serve static files:
# Add to server.js:
# app.use(express.static(path.join(__dirname, '../client/dist')));
```

### Production environment variables:
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=very_long_random_secret_here
JWT_EXPIRE=30d
CLIENT_URL=https://your-domain.com
```

---

## 🔒 Security Features

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with expiry
- Rate limiting: 100 req/15min (global), 20 req/15min (auth)
- Helmet.js security headers
- CORS configured per environment
- Input validation on all routes
- Mongoose strict schemas

---

## 📱 Responsive Breakpoints

| Breakpoint | Width   | Layout            |
|------------|---------|-------------------|
| Mobile     | < 640px | Single column     |
| Tablet     | 640px+  | 2-column grid     |
| Desktop    | 1024px+ | Sidebar + content |
| Wide       | 1280px+ | Full 3-col grid   |

---

## 🗂️ Project Structure

```
task-manager-app/
├── .env                         # Environment variables
├── README.md
│
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── components/          # Navbar, Sidebar, TaskCard, TaskForm, Loader
│   │   ├── context/             # AuthContext, TaskContext
│   │   ├── hooks/               # useAuth, useTasks
│   │   ├── layouts/             # MainLayout, AuthLayout
│   │   ├── pages/               # Dashboard, Tasks, TaskDetails, Login, Register, Settings
│   │   ├── services/            # api.js, authService.js, taskService.js
│   │   ├── utils/               # constants.js, helpers.js
│   │   └── styles/              # index.css (Tailwind + custom)
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                      # Node.js backend (Express)
    ├── config/                  # db.js, socket.js
    ├── controllers/             # authController.js, taskController.js
    ├── middleware/              # authMiddleware.js, errorMiddleware.js
    ├── models/                  # User.js, Task.js
    ├── routes/                  # authRoutes.js, taskRoutes.js
    ├── services/                # taskService.js (business logic)
    ├── utils/                   # generateToken.js
    └── server.js                # Entry point
```

---

## 🐛 Troubleshooting

**MongoDB connection failed:**
```bash
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ping')"
# Or for Atlas: check IP whitelist and credentials
```

**Port already in use:**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

**Vite proxy not working:**
Make sure server is running on port 5000 before starting the client.

**node_modules issues:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

---

## 📄 License

MIT © 2024 TaskFlow
