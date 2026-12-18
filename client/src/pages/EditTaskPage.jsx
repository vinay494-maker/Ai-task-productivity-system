import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { toInputDateValue } from '../utils/dateUtils';
import TaskForm from '../components/TaskForm';

const EditTaskPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadTask = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const res = await api.get(`/tasks/${id}`);
        const task = res.data.task;
        setInitialValues({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          status: task.status,
          category: task.category || 'General',
          deadline: toInputDateValue(task.deadline),
        });
      } catch (err) {
        setLoadError(getErrorMessage(err, 'Unable to load task details.'));
      } finally {
        setLoading(false);
      }
    };

    loadTask();
  }, [id]);

  const handleUpdateTask = async (formData) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.put(`/tasks/${id}`, formData);
      navigate('/tasks');
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to update task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Task</h1>
          <p className="page-subtitle">Update task progress, priority, category, or deadline</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state card">
          <Loader2 size={22} className="spin" />
          <span>Loading task...</span>
        </div>
      ) : loadError ? (
        <div className="card">
          <div className="alert alert-error" style={{ marginBottom: '16px' }}>
            {loadError}
          </div>
          <Link to="/tasks" className="btn btn-secondary">
            Back to My Tasks
          </Link>
        </div>
      ) : (
        <div className="card">
          <TaskForm
            initialValues={initialValues}
            onSubmit={handleUpdateTask}
            submitLabel="Update Task"
            isSubmitting={submitting}
            errorMessage={submitError}
            onCancel={() => navigate('/tasks')}
          />
        </div>
      )}
    </div>
  );
};

export default EditTaskPage;
