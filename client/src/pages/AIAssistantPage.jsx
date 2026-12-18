import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Lightbulb,
  ListChecks,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const AIAssistantPage = () => {
  const [aiStatus, setAiStatus] = useState(null);

  // Feature 1: Task Description Generator
  const [descTitle, setDescTitle] = useState('');
  const [descCategory, setDescCategory] = useState('Project');
  const [descPriority, setDescPriority] = useState('Medium');
  const [generatedDesc, setGeneratedDesc] = useState('');
  const [descNotice, setDescNotice] = useState('');
  const [descLoading, setDescLoading] = useState(false);
  const [descError, setDescError] = useState('');
  const [descCopied, setDescCopied] = useState(false);
  const [descSavedMsg, setDescSavedMsg] = useState('');

  // Feature 2: Task Breakdown
  const [breakTitle, setBreakTitle] = useState('');
  const [breakContext, setBreakContext] = useState('');
  const [steps, setSteps] = useState([]);
  const [breakNotice, setBreakNotice] = useState('');
  const [breakLoading, setBreakLoading] = useState(false);
  const [breakError, setBreakError] = useState('');
  const [stepsSavedMsg, setStepsSavedMsg] = useState('');

  // Feature 3: Productivity Suggestions
  const [suggestions, setSuggestions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [suggNotice, setSuggNotice] = useState('');
  const [suggLoading, setSuggLoading] = useState(false);
  const [suggError, setSuggError] = useState('');

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const res = await api.get('/ai/status');
        setAiStatus(res.data);
      } catch {
        // Ignore status banner error if unavailable
      }
    };
    loadStatus();
  }, []);

  const handleGenerateSuggestions = useCallback(async () => {
    setSuggLoading(true);
    setSuggError('');
    try {
      const res = await api.post('/ai/suggestions');
      setSuggestions(res.data.suggestions || []);
      setSummary(res.data.summary || null);
      setSuggNotice(res.data.notice || '');
    } catch (err) {
      setSuggError(getErrorMessage(err, 'Failed to generate productivity suggestions.'));
    } finally {
      setSuggLoading(false);
    }
  }, []);

  useEffect(() => {
    handleGenerateSuggestions();
  }, [handleGenerateSuggestions]);

  const handleGenerateDescription = async (e) => {
    e.preventDefault();
    setDescError('');
    setDescSavedMsg('');

    if (!descTitle.trim()) {
      setDescError('Please enter a task title.');
      return;
    }

    setDescLoading(true);
    try {
      const res = await api.post('/ai/generate-description', {
        title: descTitle.trim(),
        category: descCategory,
        priority: descPriority,
      });
      setGeneratedDesc(res.data.description);
      setDescNotice(res.data.notice || '');
    } catch (err) {
      setDescError(getErrorMessage(err, 'Failed to generate task description.'));
    } finally {
      setDescLoading(false);
    }
  };

  const handleCopyDescription = async () => {
    if (!generatedDesc) return;
    await navigator.clipboard.writeText(generatedDesc);
    setDescCopied(true);
    setTimeout(() => setDescCopied(false), 1800);
  };

  const handleSaveDescriptionAsTask = async () => {
    if (!descTitle.trim() || !generatedDesc) return;
    setDescError('');
    setDescSavedMsg('');
    try {
      await api.post('/tasks', {
        title: descTitle.trim(),
        description: generatedDesc,
        category: descCategory,
        priority: descPriority,
        status: 'Pending',
      });
      setDescSavedMsg('Saved as a new task in My Tasks.');
      handleGenerateSuggestions();
    } catch (err) {
      setDescError(getErrorMessage(err, 'Could not save task.'));
    }
  };

  const handleBreakdown = async (e) => {
    e.preventDefault();
    setBreakError('');
    setStepsSavedMsg('');

    if (!breakTitle.trim()) {
      setBreakError('Please enter a large task to break down.');
      return;
    }

    setBreakLoading(true);
    try {
      const res = await api.post('/ai/breakdown', {
        title: breakTitle.trim(),
        context: breakContext.trim(),
      });
      setSteps(res.data.steps || []);
      setBreakNotice(res.data.notice || '');
    } catch (err) {
      setBreakError(getErrorMessage(err, 'Failed to break down task.'));
    } finally {
      setBreakLoading(false);
    }
  };

  const handleSaveStepsAsTask = async () => {
    if (!breakTitle.trim() || steps.length === 0) return;
    setBreakError('');
    setStepsSavedMsg('');
    try {
      const formattedChecklist = steps.map((step, idx) => `${idx + 1}. ${step}`).join('\n');
      await api.post('/tasks', {
        title: breakTitle.trim(),
        description: `Action Plan:\n${formattedChecklist}`,
        category: 'Project',
        priority: 'Medium',
        status: 'Pending',
      });
      setStepsSavedMsg('Task with step-by-step plan added to My Tasks.');
      handleGenerateSuggestions();
    } catch (err) {
      setBreakError(getErrorMessage(err, 'Could not save task.'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Productivity Assistant</h1>
          <p className="page-subtitle">
            Generate task descriptions, break large goals into steps, and get productivity insights
          </p>
        </div>
      </div>

      {aiStatus && (
        <div
          className={`alert ${aiStatus.configured ? 'alert-info' : 'alert-purple'}`}
          style={{ marginBottom: '18px' }}
        >
          <Sparkles size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>{aiStatus.providerLabel}:</strong> {aiStatus.message}
          </div>
        </div>
      )}

      <div className="ai-grid">
        {/* Feature 1: Task Description Generator */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Sparkles size={18} color="#7c3aed" />
              <span>Task Description Generator</span>
            </h2>
          </div>

          <form className="form-stack" onSubmit={handleGenerateDescription}>
            {descError && <div className="alert alert-error">{descError}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="ai-desc-title">
                Task Title
              </label>
              <input
                id="ai-desc-title"
                type="text"
                className="form-control"
                placeholder="e.g., Implement JWT Authentication"
                value={descTitle}
                onChange={(e) => setDescTitle(e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="ai-desc-category">
                  Category
                </label>
                <select
                  id="ai-desc-category"
                  className="form-control"
                  value={descCategory}
                  onChange={(e) => setDescCategory(e.target.value)}
                >
                  <option value="Project">Project</option>
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
                  <option value="Personal">Personal</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ai-desc-priority">
                  Priority
                </label>
                <select
                  id="ai-desc-priority"
                  className="form-control"
                  value={descPriority}
                  onChange={(e) => setDescPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-ai" disabled={descLoading}>
              {descLoading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Description</span>
                </>
              )}
            </button>
          </form>

          {generatedDesc && (
            <div>
              <div className="ai-output-box">{generatedDesc}</div>
              {descNotice && (
                <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '6px' }}>
                  {descNotice}
                </p>
              )}
              {descSavedMsg && (
                <div className="alert alert-success" style={{ marginTop: '10px' }}>
                  {descSavedMsg}
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={handleCopyDescription}
                >
                  {descCopied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{descCopied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={handleSaveDescriptionAsTask}
                >
                  <Plus size={14} />
                  <span>Save as New Task</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feature 2: Task Breakdown */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <ListChecks size={18} color="#2563eb" />
              <span>Task Breakdown</span>
            </h2>
          </div>

          <form className="form-stack" onSubmit={handleBreakdown}>
            {breakError && <div className="alert alert-error">{breakError}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="ai-break-title">
                Large Task or Goal
              </label>
              <input
                id="ai-break-title"
                type="text"
                className="form-control"
                placeholder="e.g., Build a Portfolio Website"
                value={breakTitle}
                onChange={(e) => setBreakTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ai-break-context">
                Optional Context
              </label>
              <input
                id="ai-break-context"
                type="text"
                className="form-control"
                placeholder="e.g., Using React and deploying on Vercel"
                value={breakContext}
                onChange={(e) => setBreakContext(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={breakLoading}>
              {breakLoading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Breaking down task...</span>
                </>
              ) : (
                <>
                  <ListChecks size={16} />
                  <span>Break Into Steps</span>
                </>
              )}
            </button>
          </form>

          {steps.length > 0 && (
            <div>
              <ol className="steps-list">
                {steps.map((step, index) => (
                  <li key={`${step}-${index}`} className="step-item">
                    <span className="step-num">{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              {breakNotice && (
                <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '8px' }}>
                  {breakNotice}
                </p>
              )}
              {stepsSavedMsg && (
                <div className="alert alert-success" style={{ marginTop: '10px' }}>
                  {stepsSavedMsg}
                </div>
              )}
              <div style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={handleSaveStepsAsTask}
                >
                  <Plus size={14} />
                  <span>Save Plan to My Tasks</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feature 3: Productivity Suggestions */}
        <div className="card ai-full-card">
          <div className="card-header">
            <h2 className="card-title">
              <Lightbulb size={18} color="#7c3aed" />
              <span>Personalized Productivity Suggestions</span>
            </h2>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleGenerateSuggestions}
              disabled={suggLoading}
            >
              {suggLoading ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              <span>Refresh Insights</span>
            </button>
          </div>

          {summary && (
            <p style={{ fontSize: '0.86rem', color: '#475569' }}>
              Based on your current tasks: <strong>{summary.pending}</strong> pending,{' '}
              <strong>{summary.inProgress}</strong> in progress,{' '}
              <strong>{summary.overdue}</strong> overdue, and{' '}
              <strong>{summary.completed}</strong> completed ({summary.completionPercentage}%).
            </p>
          )}

          {suggError && (
            <div className="alert alert-error" style={{ marginTop: '12px' }}>
              {suggError}
            </div>
          )}

          {suggLoading ? (
            <div className="loading-state">
              <Loader2 size={20} className="spin" />
              <span>Analyzing your task progress...</span>
            </div>
          ) : (
            <>
              <div className="suggestion-grid">
                {suggestions.map((item, idx) => (
                  <div key={`${item.title}-${idx}`} className="suggestion-card">
                    <div className="suggestion-title">{item.title}</div>
                    <p className="suggestion-text">{item.message}</p>
                  </div>
                ))}
              </div>
              {suggNotice && (
                <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '10px' }}>
                  {suggNotice}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
