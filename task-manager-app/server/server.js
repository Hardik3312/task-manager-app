// server.js - Express Backend for TaskFlow Application
// Install dependencies:
// npm install express cors dotenv bcryptjs jsonwebtoken body-parser

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

dotenv.config();

const app = express();

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ============================================
// CONFIG
// ============================================
const JWT_SECRET =
  process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const PORT = process.env.PORT || 5000;

// ============================================
// IN-MEMORY STORAGE
// ============================================
let users = [];
let tasks = [];
let nextTaskId = 1;

// ============================================
// MODELS
// ============================================
class User {
  constructor(id, name, email, passwordHash) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = new Date();
  }
}

class Task {
  constructor(id, userId, title, description, priority, dueDate) {
    this.id = id;
    this.userId = userId;
    this.title = title;
    this.description = description || '';
    this.priority = priority || 'medium';
    this.dueDate = dueDate || null;
    this.completed = false;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

// ============================================
// HELPERS
// ============================================
const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validatePassword = (password) => {
  return password.length >= 6;
};

// ============================================
// AUTH MIDDLEWARE
// ============================================
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// ============================================
// ROOT ROUTE
// ============================================
app.get('/', (req, res) => {
  res.send('TaskFlow Backend Running 🚀');
});

// ============================================
// FIXED /api ROUTE
// ============================================
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to TaskFlow API 🚀',
    routes: {
      health: '/api/health',
      register: '/api/auth/register',
      login: '/api/auth/login',
      tasks: '/api/tasks'
    }
  });
});

// ============================================
// HEALTH ROUTE
// ============================================
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running ✅'
  });
});

// ============================================
// AUTH ROUTES
// ============================================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        message: 'Invalid email format'
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    const existingUser = users.find((u) => u.email === email);

    if (existingUser) {
      return res.status(409).json({
        message: 'User already exists'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = new User(
      Date.now().toString(),
      name,
      email,
      passwordHash
    );

    users.push(user);

    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const user = users.find((u) => u.email === email);

    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    const match = await bcrypt.compare(password, user.passwordHash);

    if (!match) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// Current user
app.get('/api/auth/me', authenticate, (req, res) => {
  const user = users.find((u) => u.id === req.userId);

  if (!user) {
    return res.status(404).json({
      message: 'User not found'
    });
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

// ============================================
// TASK ROUTES
// ============================================

// Create task
app.post('/api/tasks', authenticate, (req, res) => {
  const { title, description, priority, dueDate } = req.body;

  if (!title) {
    return res.status(400).json({
      message: 'Task title is required'
    });
  }

  const task = new Task(
    nextTaskId++,
    req.userId,
    title,
    description,
    priority,
    dueDate
  );

  tasks.push(task);

  res.status(201).json(task);
});

// Get all tasks
app.get('/api/tasks', authenticate, (req, res) => {
  const userTasks = tasks.filter(
    (task) => task.userId === req.userId
  );

  res.json(userTasks);
});

// Get single task
app.get('/api/tasks/:id', authenticate, (req, res) => {
  const task = tasks.find(
    (t) => t.id === parseInt(req.params.id)
  );

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  if (task.userId !== req.userId) {
    return res.status(403).json({
      message: 'Unauthorized'
    });
  }

  res.json(task);
});

// Update task
app.put('/api/tasks/:id', authenticate, (req, res) => {
  const task = tasks.find(
    (t) => t.id === parseInt(req.params.id)
  );

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  if (task.userId !== req.userId) {
    return res.status(403).json({
      message: 'Unauthorized'
    });
  }

  const {
    title,
    description,
    priority,
    dueDate,
    completed
  } = req.body;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (completed !== undefined) task.completed = completed;

  task.updatedAt = new Date();

  res.json(task);
});

// Delete task
app.delete('/api/tasks/:id', authenticate, (req, res) => {
  const index = tasks.findIndex(
    (t) => t.id === parseInt(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  if (tasks[index].userId !== req.userId) {
    return res.status(403).json({
      message: 'Unauthorized'
    });
  }

  tasks.splice(index, 1);

  res.json({
    message: 'Task deleted successfully'
  });
});

// ============================================
// 404 HANDLER
// ============================================
app.use((req, res) => {
  res.status(404).json({
    message: 'Endpoint not found'
  });
});

// ============================================
// ERROR HANDLER
// ============================================
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: 'Internal server error'
  });
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║     TaskFlow Server Started 🚀       ║
║  Server: http://localhost:${PORT}     
║  API:    http://localhost:${PORT}/api
╚═══════════════════════════════════════╝
`);
});

module.exports = app;