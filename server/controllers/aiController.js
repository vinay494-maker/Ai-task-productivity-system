const Task = require('../models/Task');
const aiService = require('../services/aiService');
const { calculateTaskStatistics } = require('../services/taskService');

/**
 * @desc    Get AI service mode (Gemini API or Mock AI Service)
 * @route   GET /api/ai/status
 * @access  Private
 */
const getStatus = async (req, res) => {
  res.status(200).json(aiService.getAIStatus());
};

/**
 * @desc    Generate a task description from a task title
 * @route   POST /api/ai/generate-description
 * @access  Private
 */
const generateDescription = async (req, res, next) => {
  try {
    const { title, category, priority } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Please enter a task title first.' });
    }

    const result = await aiService.generateTaskDescription({
      title: title.trim(),
      category,
      priority,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Break a large task into smaller manageable steps
 * @route   POST /api/ai/breakdown
 * @access  Private
 */
const breakdownTask = async (req, res, next) => {
  try {
    const { title, context } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Please enter a task to break down.' });
    }

    const result = await aiService.generateTaskBreakdown({
      title: title.trim(),
      context: context ? context.trim() : '',
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate productivity suggestions from the user's actual tasks
 * @route   POST /api/ai/suggestions
 * @access  Private
 */
const getProductivitySuggestions = async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user._id }).lean();
    const stats = calculateTaskStatistics(tasks);

    const highPriorityPending = tasks.filter(
      (task) => task.priority === 'High' && task.status !== 'Completed'
    ).length;

    const sampleOverdueTitles = stats.overdueTasks.slice(0, 3).map((t) => t.title);
    const samplePendingTitles = tasks
      .filter((t) => t.status === 'Pending')
      .slice(0, 3)
      .map((t) => t.title);

    const result = await aiService.generateProductivitySuggestions({
      counts: stats.counts,
      highPriorityPending,
      sampleOverdueTitles,
      samplePendingTitles,
    });

    res.status(200).json({
      ...result,
      summary: stats.counts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStatus,
  generateDescription,
  breakdownTask,
  getProductivitySuggestions,
};
