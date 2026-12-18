import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Folder,
  ListTodo,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { formatDate, isTaskOverdue } from '../utils/dateUtils';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';

const MyTasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, Filter & Sort state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('created_desc');

  // Delete confirmation modal state
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/tasks', {
        params: {
          search: search.trim() || undefined,
          status: statusFilter,
          priority: priorityFilter,
          sortBy,
        },
      });
      setTasks(res.data.tasks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleQuickStatusChange = async (taskId, nextStatus) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.task : t)));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${taskToDelete._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      setTaskToDelete(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
      setTaskToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || priorityFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSortBy('created_desc');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            Search, filter, prioritize, and track all your personal tasks
          </p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          <Plus size={18} />
          <span>New Task</span>
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '18px' }}>
        <div className="filters-bar" style={{ marginBottom: 0 }}>
          <div className="search-input-wrap">
            <Search size={16} className="search-input-icon" />
            <input
              type="text"
              className="form-control"
              placeholder="Search tasks by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            className="form-control"
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            className="form-control"
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="created_desc">Newest First</option>
            <option value="created_asc">Oldest First</option>
            <option value="deadline_asc">Deadline (Earliest)</option>
            <option value="deadline_desc">Deadline (Latest)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state card">
          <Loader2 size={22} className="spin" />
          <span>Loading tasks...</span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <ListTodo size={36} color="#94a3b8" />
          <h3>{hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}</h3>
          <p>
            {hasActiveFilters
              ? 'Try clearing your search text or changing the status/priority filters.'
              : 'Create your first task to start organizing your work and tracking deadlines.'}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Clear Filters
            </button>
          ) : (
            <Link to="/tasks/new" className="btn btn-primary">
              <Plus size={16} />
              <span>Create First Task</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="tasks-list">
          {tasks.map((task) => {
            const overdue = isTaskOverdue(task);
            return (
              <div key={task._id} className="task-card">
                <div className="task-card-main">
                  <div className="task-card-top">
                    <h3
                      className={`task-card-title ${
                        task.status === 'Completed' ? 'completed' : ''
                      }`}
                    >
                      {task.title}
                    </h3>
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    {overdue && <span className="badge badge-overdue">Overdue</span>}
                  </div>

                  {task.description && <p className="task-card-desc">{task.description}</p>}

                  <div className="task-card-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Folder size={14} />
                      {task.category || 'General'}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Calendar size={14} />
                      Due: {formatDate(task.deadline)}
                    </span>
                    <span>Created: {formatDate(task.createdAt)}</span>
                  </div>
                </div>

                <div className="task-card-actions">
                  <select
                    className="form-control"
                    aria-label={`Change status for ${task.title}`}
                    value={task.status}
                    onChange={(e) => handleQuickStatusChange(task._id, e.target.value)}
                    style={{ width: '138px', padding: '6px 10px', fontSize: '0.84rem' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <Link
                    to={`/tasks/${task._id}/edit`}
                    className="icon-btn"
                    title="Edit task"
                    aria-label={`Edit ${task.title}`}
                  >
                    <Pencil size={16} />
                  </Link>

                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Delete task"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => setTaskToDelete(task)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
};

export default MyTasksPage;
