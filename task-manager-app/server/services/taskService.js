const Task = require('../models/Task');

const getTasks = async (filters, sort, page, limit) => {
  const skip = (page - 1) * limit;
  const [tasks, total] = await Promise.all([
    Task.find(filters).sort(sort).skip(skip).limit(limit).lean({ virtuals: true }),
    Task.countDocuments(filters),
  ]);

  return {
    data: { tasks },
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getStats = async (userId) => {
  const [statusStats, priorityStats, categoryStats, recentTasks, overdueCount] =
    await Promise.all([
      Task.aggregate([
        { $match: { owner: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { owner: userId, status: { $ne: 'archived' } } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { owner: userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Task.find({ owner: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean({ virtuals: true }),
      Task.countDocuments({
        owner: userId,
        dueDate: { $lt: new Date() },
        status: { $nin: ['completed', 'archived'] },
      }),
    ]);

  const statusMap = statusStats.reduce((acc, s) => {
    acc[s._id] = s.count;
    return acc;
  }, {});

  return {
    total: Object.values(statusMap).reduce((a, b) => a + b, 0),
    todo: statusMap.todo || 0,
    inProgress: statusMap['in-progress'] || 0,
    completed: statusMap.completed || 0,
    archived: statusMap.archived || 0,
    overdue: overdueCount,
    priorityBreakdown: priorityStats,
    categoryBreakdown: categoryStats,
    recentTasks,
  };
};

const getTaskById = async (id, userId) => {
  return Task.findOne({ _id: id, owner: userId }).lean({ virtuals: true });
};

const createTask = async (data) => {
  const task = await Task.create(data);
  return task.toObject({ virtuals: true });
};

const updateTask = async (id, userId, data) => {
  const task = await Task.findOneAndUpdate(
    { _id: id, owner: userId },
    { ...data },
    { new: true, runValidators: true }
  ).lean({ virtuals: true });
  return task;
};

const deleteTask = async (id, userId) => {
  return Task.findOneAndDelete({ _id: id, owner: userId });
};

const toggleStar = async (id, userId) => {
  const task = await Task.findOne({ _id: id, owner: userId });
  if (!task) return null;
  task.isStarred = !task.isStarred;
  await task.save();
  return task.toObject({ virtuals: true });
};

const updateSubtask = async (taskId, subtaskId, userId, data) => {
  const task = await Task.findOne({ _id: taskId, owner: userId });
  if (!task) return null;
  const subtask = task.subtasks.id(subtaskId);
  if (!subtask) return null;
  Object.assign(subtask, data);
  await task.save();
  return task.toObject({ virtuals: true });
};

const bulkUpdate = async (ids, userId, update) => {
  return Task.updateMany({ _id: { $in: ids }, owner: userId }, update);
};

module.exports = {
  getTasks,
  getStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleStar,
  updateSubtask,
  bulkUpdate,
};
