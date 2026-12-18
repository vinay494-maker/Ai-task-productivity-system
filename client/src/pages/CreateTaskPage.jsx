import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';
import TaskForm from '../components/TaskForm';

const CreateTaskPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreateTask = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      await api.post('/tasks', formData);
      navigate('/tasks');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create New Task</h1>
          <p className="page-subtitle">
            Add task details, set a deadline, or draft a description with AI
          </p>
        </div>
      </div>

      <div className="card">
        <TaskForm
          onSubmit={handleCreateTask}
          submitLabel="Create Task"
          isSubmitting={submitting}
          errorMessage={error}
          onCancel={() => navigate('/tasks')}
        />
      </div>
    </div>
  );
};

export default CreateTaskPage;
