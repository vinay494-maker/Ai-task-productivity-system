const Task = require('../models/Task');
const { calculateTaskStatistics } = require('../services/taskService');

/**
 * @desc    Get dashboard task counts, deadlines, and productivity stats
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user._id }).lean();
    const stats = calculateTaskStatistics(tasks);

    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
