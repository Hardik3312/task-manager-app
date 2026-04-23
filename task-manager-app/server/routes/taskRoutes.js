const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  getTaskStats,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  toggleStar,
  updateSubtask,
  bulkUpdate,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/stats', getTaskStats);

router.get('/', getTasks);

router.post(
  '/',
  [
    body('title')
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Title must be between 3 and 100 characters'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Invalid priority'),
    body('status')
      .optional()
      .isIn(['todo', 'in-progress', 'completed', 'archived'])
      .withMessage('Invalid status'),
  ],
  createTask
);

router.patch('/bulk', bulkUpdate);

router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/star', toggleStar);
router.patch('/:id/subtasks/:subtaskId', updateSubtask);

module.exports = router;
