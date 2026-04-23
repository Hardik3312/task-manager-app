const asyncHandler = require('express-async-handler');
const { validationResult } = require('express-validator');
const taskService = require('../services/taskService');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, category, search, sort, page = 1, limit = 20 } = req.query;

  const filters = { owner: req.user._id };
  if (status) filters.status = status;
  if (priority) filters.priority = priority;
  if (category) filters.category = category;
  if (search) {
    filters.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'due-asc': { dueDate: 1 },
    'due-desc': { dueDate: -1 },
    priority: { priority: -1 },
    title: { title: 1 },
  };

  const result = await taskService.getTasks(
    filters,
    sortOptions[sort] || { createdAt: -1 },
    parseInt(page),
    parseInt(limit)
  );

  res.json({ success: true, ...result });
});

// @desc    Get task stats (dashboard)
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = asyncHandler(async (req, res) => {
  const stats = await taskService.getStats(req.user._id);
  res.json({ success: true, data: stats });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user._id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  res.json({ success: true, data: { task } });
});

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }

  const task = await taskService.createTask({ ...req.body, owner: req.user._id });

  // Emit socket event
  const { getIO } = require('../config/socket');
  try {
    getIO().to(`user_${req.user._id}`).emit('task:created', task);
  } catch (e) {}

  res.status(201).json({ success: true, message: 'Task created', data: { task } });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, req.body);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const { getIO } = require('../config/socket');
  try {
    getIO().to(`user_${req.user._id}`).emit('task:updated', task);
  } catch (e) {}

  res.json({ success: true, message: 'Task updated', data: { task } });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await taskService.deleteTask(req.params.id, req.user._id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const { getIO } = require('../config/socket');
  try {
    getIO().to(`user_${req.user._id}`).emit('task:deleted', { _id: req.params.id });
  } catch (e) {}

  res.json({ success: true, message: 'Task deleted' });
});

// @desc    Toggle task star
// @route   PATCH /api/tasks/:id/star
// @access  Private
const toggleStar = asyncHandler(async (req, res) => {
  const task = await taskService.toggleStar(req.params.id, req.user._id);
  res.json({ success: true, data: { task } });
});

// @desc    Update subtask
// @route   PATCH /api/tasks/:id/subtasks/:subtaskId
// @access  Private
const updateSubtask = asyncHandler(async (req, res) => {
  const task = await taskService.updateSubtask(
    req.params.id,
    req.params.subtaskId,
    req.user._id,
    req.body
  );
  res.json({ success: true, data: { task } });
});

// @desc    Bulk update tasks
// @route   PATCH /api/tasks/bulk
// @access  Private
const bulkUpdate = asyncHandler(async (req, res) => {
  const { ids, update } = req.body;
  const result = await taskService.bulkUpdate(ids, req.user._id, update);
  res.json({ success: true, message: `${result.modifiedCount} tasks updated` });
});

module.exports = {
  getTasks,
  getTaskStats,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  toggleStar,
  updateSubtask,
  bulkUpdate,
};
