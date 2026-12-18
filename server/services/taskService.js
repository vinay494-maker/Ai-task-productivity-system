/**
 * Return start of today in UTC so date-only deadlines (YYYY-MM-DD)
 * are not marked overdue on the same calendar day.
 */
const getTodayStartUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

/**
 * Determine whether a task is overdue.
 */
const isTaskOverdue = (task, todayStartUTC = getTodayStartUTC()) => {
  if (!task.deadline || task.status === 'Completed') {
    return false;
  }
  return new Date(task.deadline) < todayStartUTC;
};

/**
 * Compute summary statistics and breakdowns for a user's task list.
 */
const calculateTaskStatistics = (tasks) => {
  const todayStartUTC = getTodayStartUTC();

  let completed = 0;
  let pending = 0;
  let inProgress = 0;
  let overdue = 0;

  const priorityBreakdown = {
    High: { total: 0, completed: 0 },
    Medium: { total: 0, completed: 0 },
    Low: { total: 0, completed: 0 },
  };

  const categoryMap = {};
  const overdueList = [];
  const upcomingList = [];

  for (const task of tasks) {
    if (task.status === 'Completed') completed += 1;
    else if (task.status === 'In Progress') inProgress += 1;
    else pending += 1;

    if (priorityBreakdown[task.priority]) {
      priorityBreakdown[task.priority].total += 1;
      if (task.status === 'Completed') {
        priorityBreakdown[task.priority].completed += 1;
      }
    }

    const catName = task.category || 'General';
    if (!categoryMap[catName]) {
      categoryMap[catName] = { category: catName, total: 0, completed: 0 };
    }
    categoryMap[catName].total += 1;
    if (task.status === 'Completed') {
      categoryMap[catName].completed += 1;
    }

    if (task.deadline && task.status !== 'Completed') {
      if (isTaskOverdue(task, todayStartUTC)) {
        overdue += 1;
        overdueList.push(task);
      } else {
        upcomingList.push(task);
      }
    }
  }

  const total = tasks.length;
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const upcomingDeadlines = upcomingList
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  const overdueTasks = overdueList
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  const categoryBreakdown = Object.values(categoryMap).sort((a, b) => b.total - a.total);

  return {
    counts: {
      total,
      completed,
      pending,
      inProgress,
      overdue,
      completionPercentage,
    },
    priorityBreakdown,
    categoryBreakdown,
    recentTasks,
    upcomingDeadlines,
    overdueTasks,
  };
};

module.exports = {
  getTodayStartUTC,
  isTaskOverdue,
  calculateTaskStatistics,
};
