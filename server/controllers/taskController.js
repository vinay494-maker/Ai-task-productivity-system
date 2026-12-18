const mongoose = require('mongoose');
const Task = require('../models/Task');
const { PRIORITIES, STATUSES } = require('../models/Task');

/**
 * Escape special regex characters in search queries to avoid invalid regex errors.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validate task input fields shared across create and update endpoints.
 */
const validateTaskPayload = ({ title, priority, status, deadline }) => {
  if (!title || !title.trim()) {
    return 'Task title is required.';
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return `Priority must be one of: ${PRIORITIES.join(', ')}.`;
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    return `Status must be one of: ${STATUSES.join(', ')}.`;
  }

  if (deadline !== undefined && deadline !== null && deadline !== '') {
    const parsedDate = new Date(deadline);
    if (Number.isNaN(parsedDate.getTime())) {
      return 'Invalid deadline date format.';
    }
  }

  return null;
};

/**
 * Fetch a task by ID and ensure it belongs to the authenticated user.
 */
const findOwnedTask = async (taskId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    return { errorStatus: 400, errorMessage: 'Invalid task ID.' };
  }

  const task = await Task.findById(taskId);
  if (!task) {
    return { errorStatus: 404, errorMessage: 'Task not found.' };
  }

  if (task.userId.toString() !== userId.toString()) {
    return { errorStatus: 403, errorMessage: 'You do not have permission to access this task.' };
  }

  return { task };
};

/**
 * @desc    Get all tasks for the logged-in user (with search, filter, sort)
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, category, sortBy = 'created_desc' } = req.query;

    const query = { userId: req.user._id };

    if (status && status !== 'All' && STATUSES.includes(status)) {
      query.status = status;
    }

    if (priority && priority !== 'All' && PRIORITIES.includes(priority)) {
      query.priority = priority;
    }

    if (category && category !== 'All') {
      query.category = category.trim();
    }

    if (search && search.trim()) {
      const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ title: safeRegex }, { description: safeRegex }];
    }

    let tasks = await Task.find(query).sort({ createdAt: -1 });

    // Apply requested sorting (handling null deadlines cleanly)
    if (sortBy === 'created_asc') {
      tasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'deadline_asc') {
      tasks.sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline) - new Date(b.deadline);
      });
    } else if (sortBy === 'deadline_desc') {
      tasks.sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(b.deadline) - new Date(a.deadline);
      });
    }

    res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single task by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = async (req, res, next) => {
  try {
    const { task, errorStatus, errorMessage } = await findOwnedTask(req.params.id, req.user._id);
    if (errorStatus) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, category, deadline } = req.body;

    const validationError = validateTaskPayload({ title, priority, status, deadline });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'Medium',
      status: status || 'Pending',
      category: category && category.trim() ? category.trim() : 'General',
      deadline: deadline ? new Date(deadline) : null,
      userId: req.user._id,
    });

    res.status(201).json({
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const { task, errorStatus, errorMessage } = await findOwnedTask(req.params.id, req.user._id);
    if (errorStatus) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    const { title, description, priority, status, category, deadline } = req.body;

    const nextTitle = title !== undefined ? title : task.title;
    const validationError = validateTaskPayload({
      title: nextTitle,
      priority,
      status,
      deadline,
    });

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (category !== undefined) {
      task.category = category.trim() || 'General';
    }
    if (deadline !== undefined) {
      task.deadline = deadline ? new Date(deadline) : null;
    }

    const updatedTask = await task.save();

    res.status(200).json({
      message: 'Task updated successfully.',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const { task, errorStatus, errorMessage } = await findOwnedTask(req.params.id, req.user._id);
    if (errorStatus) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    await task.deleteOne();

    res.status(200).json({
      message: 'Task deleted successfully.',
      deletedTaskId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
