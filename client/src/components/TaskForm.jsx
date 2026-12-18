import { useEffect, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const CATEGORIES = ['General', 'Work', 'Study', 'Project', 'Personal', 'Health'];

const TaskForm = ({
  initialValues = {},
  onSubmit,
  submitLabel = 'Save Task',
  isSubmitting = false,
  errorMessage = '',
  onCancel,
}) => {
  const [title, setTitle] = useState(initialValues.title || '');
  const [description, setDescription] = useState(initialValues.description || '');
  const [priority, setPriority] = useState(initialValues.priority || 'Medium');
  const [status, setStatus] = useState(initialValues.status || 'Pending');
  const [category, setCategory] = useState(initialValues.category || 'General');
  const [deadline, setDeadline] = useState(initialValues.deadline || '');

  const [localError, setLocalError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState('');

  useEffect(() => {
    setTitle(initialValues.title || '');
    setDescription(initialValues.description || '');
    setPriority(initialValues.priority || 'Medium');
    setStatus(initialValues.status || 'Pending');
    setCategory(initialValues.category || 'General');
    setDeadline(initialValues.deadline || '');
  }, [
    initialValues.title,
    initialValues.description,
    initialValues.priority,
    initialValues.status,
    initialValues.category,
    initialValues.deadline,
  ]);

  const handleGenerateDescription = async () => {
    setLocalError('');
    setAiNotice('');

    if (!title.trim()) {
      setLocalError('Enter a task title first so AI can generate a description.');
      return;
    }

    setAiLoading(true);
    try {
      const res = await api.post('/ai/generate-description', {
        title: title.trim(),
        category,
        priority,
      });
      setDescription(res.data.description);
      setAiNotice(res.data.notice || `Generated via ${res.data.providerLabel}`);
    } catch (error) {
      setLocalError(getErrorMessage(error, 'Could not generate task description.'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!title.trim()) {
      setLocalError('Task title is required.');
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category,
      deadline: deadline || null,
    });
  };

  const displayError = localError || errorMessage;

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      {displayError && <div className="alert alert-error">{displayError}</div>}
      {aiNotice && <div className="alert alert-purple">{aiNotice}</div>}

      <div className="form-group">
        <label className="form-label" htmlFor="task-title">
          Task Title *
        </label>
        <input
          id="task-title"
          type="text"
          className="form-control"
          placeholder="e.g., Build REST API for user authentication"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={150}
          required
        />
      </div>

      <div className="form-group">
        <div className="form-label-row">
          <label className="form-label" htmlFor="task-description">
            Description
          </label>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={handleGenerateDescription}
            disabled={aiLoading || isSubmitting}
          >
            {aiLoading ? (
              <>
                <Loader2 size={14} className="spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} color="#7c3aed" />
                <span>Generate with AI</span>
              </>
            )}
          </button>
        </div>
        <textarea
          id="task-description"
          className="form-control"
          placeholder="Add details, acceptance criteria, or notes..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
        />
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="task-priority">
            Priority
          </label>
          <select
            id="task-priority"
            className="form-control"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="task-status">
            Status
          </label>
          <select
            id="task-status"
            className="form-control"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="task-category">
            Category
          </label>
          <select
            id="task-category"
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="task-deadline">
            Deadline
          </label>
          <input
            id="task-deadline"
            type="date"
            className="form-control"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="spin" />
              <span>Saving...</span>
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
