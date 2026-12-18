export const StatusBadge = ({ status }) => {
  const statusClass =
    status === 'Completed'
      ? 'badge-completed'
      : status === 'In Progress'
        ? 'badge-progress'
        : 'badge-pending';

  return <span className={`badge ${statusClass}`}>{status}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const priorityClass =
    priority === 'High'
      ? 'badge-high'
      : priority === 'Low'
        ? 'badge-low'
        : 'badge-medium';

  return <span className={`badge ${priorityClass}`}>{priority} Priority</span>;
};
