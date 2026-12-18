import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  ListTodo,
  Loader2,
  PlayCircle,
  Plus,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, isTaskOverdue } from '../utils/dateUtils';
import StatCard from '../components/StatCard';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="loading-state card">
        <Loader2 size={22} className="spin" />
        <span>Loading your productivity dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert alert-error" style={{ marginBottom: '14px' }}>
          {error}
        </div>
        <button type="button" className="btn btn-primary" onClick={fetchDashboard}>
          Retry
        </button>
      </div>
    );
  }

  const {
    counts,
    priorityBreakdown,
    categoryBreakdown,
    recentTasks,
    upcomingDeadlines,
  } = stats;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0] || 'there'}</h1>
          <p className="page-subtitle">
            Here is an overview of your tasks, deadlines, and productivity progress
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/ai-assistant" className="btn btn-ai">
            <Sparkles size={17} />
            <span>AI Assistant</span>
          </Link>
          <Link to="/tasks/new" className="btn btn-primary">
            <Plus size={18} />
            <span>New Task</span>
          </Link>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="stats-grid">
        <StatCard
          label="Total Tasks"
          value={counts.total}
          icon={ListTodo}
          iconBg="#eff6ff"
          iconColor="#2563eb"
        />
        <StatCard
          label="Completed"
          value={counts.completed}
          icon={CheckCircle2}
          iconBg="#dcfce7"
          iconColor="#15803d"
        />
        <StatCard
          label="Pending"
          value={counts.pending}
          icon={Clock}
          iconBg="#fef3c7"
          iconColor="#b45309"
        />
        <StatCard
          label="In Progress"
          value={counts.inProgress}
          icon={PlayCircle}
          iconBg="#f5f3ff"
          iconColor="#7c3aed"
        />
        <StatCard
          label="Overdue"
          value={counts.overdue}
          icon={AlertTriangle}
          iconBg="#fee2e2"
          iconColor="#b91c1c"
        />
      </div>

      {/* Overall Completion Bar */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: '10px' }}>
          <h2 className="card-title">Overall Task Completion</h2>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#2563eb' }}>
            {counts.completionPercentage}%
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${counts.completionPercentage}%` }}
          />
        </div>
        <p style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '10px' }}>
          {counts.completed} of {counts.total} total tasks completed
          {counts.overdue > 0 ? ` • ${counts.overdue} overdue task(s) need attention` : ''}
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Recent Tasks */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <ListTodo size={18} color="#2563eb" />
              <span>Recent Tasks</span>
            </h2>
            <Link to="/tasks" style={{ fontSize: '0.84rem', color: '#2563eb', fontWeight: 600 }}>
              View all
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              No tasks created yet. Click &ldquo;New Task&rdquo; to get started.
            </p>
          ) : (
            <div className="list-stack">
              {recentTasks.map((task) => (
                <Link key={task._id} to={`/tasks/${task._id}/edit`} className="mini-task-row">
                  <div style={{ minWidth: 0 }}>
                    <div className="mini-task-title">{task.title}</div>
                    <div className="mini-task-meta">
                      {task.category || 'General'} • Due {formatDate(task.deadline)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    <StatusBadge status={task.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar size={18} color="#7c3aed" />
              <span>Upcoming Deadlines</span>
            </h2>
            <Link to="/tasks" style={{ fontSize: '0.84rem', color: '#2563eb', fontWeight: 600 }}>
              Manage
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              No upcoming deadlines scheduled for active tasks.
            </p>
          ) : (
            <div className="list-stack">
              {upcomingDeadlines.map((task) => (
                <Link key={task._id} to={`/tasks/${task._id}/edit`} className="mini-task-row">
                  <div style={{ minWidth: 0 }}>
                    <div className="mini-task-title">{task.title}</div>
                    <div className="mini-task-meta">
                      Due: <strong>{formatDate(task.deadline)}</strong>
                      {isTaskOverdue(task) ? ' (Overdue)' : ''}
                    </div>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Productivity Statistics by Priority */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <BarChart3 size={18} color="#2563eb" />
              <span>Productivity by Priority</span>
            </h2>
          </div>

          <div className="list-stack" style={{ gap: '14px' }}>
            {['High', 'Medium', 'Low'].map((level) => {
              const item = priorityBreakdown[level] || { total: 0, completed: 0 };
              const pct = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;

              return (
                <div key={level}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      marginBottom: '6px',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{level} Priority</span>
                    <span style={{ color: '#64748b' }}>
                      {item.completed}/{item.total} done ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${level === 'High' ? 'purple' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Productivity Statistics by Category */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <BarChart3 size={18} color="#7c3aed" />
              <span>Tasks by Category</span>
            </h2>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              Category distribution will appear once you add tasks.
            </p>
          ) : (
            <div className="list-stack" style={{ gap: '14px' }}>
              {categoryBreakdown.slice(0, 5).map((cat) => {
                const pct = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0;
                return (
                  <div key={cat.category}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.86rem',
                        marginBottom: '6px',
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{cat.category}</span>
                      <span style={{ color: '#64748b' }}>
                        {cat.completed}/{cat.total} completed
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill green" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
