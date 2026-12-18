/**
 * Format a date value into a readable date string (e.g., Dec 18, 2026).
 */
export const formatDate = (dateValue) => {
  if (!dateValue) return 'No deadline';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'No deadline';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

/**
 * Convert an ISO date string into YYYY-MM-DD for <input type="date" />.
 */
export const toInputDateValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

/**
 * Check whether a task is overdue compared to the start of today (UTC).
 */
export const isTaskOverdue = (task) => {
  if (!task?.deadline || task.status === 'Completed') {
    return false;
  }
  const now = new Date();
  const todayStartUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  return new Date(task.deadline) < todayStartUTC;
};
