const axios = require('axios');

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

/**
 * Check whether a Google Gemini API key is configured.
 */
const isGeminiConfigured = () => {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
};

/**
 * Return current AI provider status so the frontend can display it transparently.
 */
const getAIStatus = () => {
  const configured = isGeminiConfigured();
  return {
    mode: configured ? 'gemini' : 'mock',
    configured,
    model: configured ? DEFAULT_GEMINI_MODEL : 'rule-based-mock-v1',
    providerLabel: configured ? 'Google Gemini API' : 'Mock AI Service',
    message: configured
      ? `Connected using Google Gemini (${DEFAULT_GEMINI_MODEL}).`
      : 'Running in Mock AI Service mode. Add GEMINI_API_KEY to server/.env to enable live Gemini responses.',
  };
};

/**
 * Send a text prompt to Google Gemini generateContent REST endpoint.
 */
const callGeminiAPI = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY.trim();
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const response = await axios.post(
    endpoint,
    {
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      timeout: 15000,
    }
  );

  const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response received from Gemini API.');
  }

  return text.trim();
};

/**
 * Parse numbered/bulleted lines from an LLM response into a clean string array.
 */
const parseStepsFromText = (text) => {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.replace(/^(\d+[.)]|[-*•])\s*/, '').trim())
    .filter((line) => line.length > 0)
    .slice(0, 10);
};

// ============================================================================
// Documented Mock AI Service (used when GEMINI_API_KEY is not configured)
// ============================================================================

const mockGenerateDescription = ({ title, category = 'General', priority = 'Medium' }) => {
  const cleanTitle = title.trim();
  const lower = cleanTitle.toLowerCase();

  let focus = `Complete all core deliverables for "${cleanTitle}" in an organized, verifiable way.`;
  if (lower.includes('api') || lower.includes('backend') || lower.includes('server')) {
    focus = `Design and implement the backend endpoints, request validation, error handling, and database queries required for "${cleanTitle}".`;
  } else if (lower.includes('ui') || lower.includes('page') || lower.includes('website') || lower.includes('react')) {
    focus = `Build a clean, responsive user interface for "${cleanTitle}", wire up state and API integration, and test across desktop and mobile viewports.`;
  } else if (lower.includes('study') || lower.includes('learn') || lower.includes('interview') || lower.includes('prep')) {
    focus = `Review key concepts, practice hands-on examples, and summarize core notes to gain confidence in "${cleanTitle}".`;
  } else if (lower.includes('bug') || lower.includes('fix') || lower.includes('test')) {
    focus = `Reproduce the issue, identify the root cause, apply a clean fix for "${cleanTitle}", and verify no regressions remain.`;
  }

  const priorityNote =
    priority === 'High'
      ? 'This is a high-priority item and should be scheduled for immediate focused execution.'
      : priority === 'Low'
        ? 'Handle this once higher-priority commitments are on track.'
        : 'Schedule dedicated time blocks this week to keep steady momentum.';

  return [
    `Objective: ${focus}`,
    `Category: ${category} | Priority: ${priority}.`,
    `Key Checklist:\n- Define clear acceptance criteria before starting.\n- Break work into small milestones and track progress.\n- Review and test the final outcome before marking as Completed.`,
    `Note: ${priorityNote}`,
  ].join('\n\n');
};

const mockGenerateBreakdown = ({ title }) => {
  const lower = title.toLowerCase();

  if (lower.includes('portfolio') || lower.includes('website')) {
    return [
      'Plan website structure and sections (Home, About, Projects, Contact).',
      'Set up the React application and folder structure.',
      'Build the navigation bar and hero/homepage layout.',
      'Create the projects showcase section with live and GitHub links.',
      'Add a working contact form with validation.',
      'Test responsiveness across desktop, tablet, and mobile screens.',
      'Deploy the application and verify the live URL.',
    ];
  }

  if (lower.includes('api') || lower.includes('backend') || lower.includes('auth')) {
    return [
      'Define the data model and required API endpoints.',
      'Create Mongoose schemas and validation rules.',
      'Implement controller functions and HTTP status handling.',
      'Add authentication/authorization middleware where needed.',
      'Test all endpoints with sample valid and invalid payloads.',
      'Document request/response formats in README.',
    ];
  }

  if (lower.includes('study') || lower.includes('exam') || lower.includes('interview')) {
    return [
      'List the core topics and identify weak areas first.',
      'Review fundamentals and write concise revision notes.',
      'Solve 3 to 5 practical problems or coding exercises.',
      'Practice explaining solutions aloud in clear steps.',
      'Do a timed mock review and revisit missed concepts.',
    ];
  }

  if (lower.includes('bug') || lower.includes('fix') || lower.includes('debug')) {
    return [
      'Reproduce the issue reliably and note exact error messages.',
      'Inspect related logs, API responses, and component state.',
      'Isolate the root cause in the code.',
      'Implement a minimal, clean fix without breaking related flows.',
      'Re-test edge cases to confirm the bug is resolved.',
    ];
  }

  return [
    `Clarify the goal and final deliverables for "${title.trim()}".`,
    'Gather required references, tools, or starter files.',
    'Complete the core implementation in focused 25–45 minute blocks.',
    'Review the work against requirements and polish details.',
    'Test everything end-to-end and mark the task as Completed.',
  ];
};

const mockGenerateSuggestions = (stats) => {
  const { counts, highPriorityPending } = stats;
  const suggestions = [];

  if (counts.total === 0) {
    suggestions.push({
      type: 'info',
      title: 'Start with 3 Core Tasks',
      message: 'You have no tasks yet. Add 2–3 key tasks with realistic deadlines to start tracking your daily momentum.',
    });
    return suggestions;
  }

  if (counts.overdue > 0) {
    suggestions.push({
      type: 'warning',
      title: `Resolve ${counts.overdue} Overdue Task${counts.overdue > 1 ? 's' : ''} First`,
      message: 'Overdue items create mental clutter. Either complete the quickest overdue task today or reschedule unrealistic deadlines.',
    });
  }

  if (highPriorityPending > 0) {
    suggestions.push({
      type: 'priority',
      title: `Focus on ${highPriorityPending} High-Priority Task${highPriorityPending > 1 ? 's' : ''}`,
      message: 'Tackle your highest-priority pending work during your peak energy hours before switching to smaller tasks.',
    });
  }

  if (counts.inProgress > 3) {
    suggestions.push({
      type: 'focus',
      title: 'Limit Work In Progress',
      message: `You currently have ${counts.inProgress} tasks In Progress. Finish 1 or 2 before starting new ones to avoid context switching.`,
    });
  } else if (counts.pending > 0 && counts.inProgress === 0) {
    suggestions.push({
      type: 'focus',
      title: 'Pick One Task to Move In Progress',
      message: 'You have pending tasks waiting. Pick one manageable task now and move its status to In Progress.',
    });
  }

  if (counts.completionPercentage >= 70) {
    suggestions.push({
      type: 'success',
      title: `Strong Completion Rate (${counts.completionPercentage}%)`,
      message: 'Great consistency! Keep reviewing upcoming deadlines at the start of each day to maintain this pace.',
    });
  } else {
    suggestions.push({
      type: 'tip',
      title: 'Break Large Tasks into Smaller Steps',
      message: `Your completion rate is ${counts.completionPercentage}%. Use the Task Breakdown tool to split intimidating tasks into 20-minute steps.`,
    });
  }

  return suggestions;
};

// ============================================================================
// Public Service Functions (Gemini API with explicit Mock AI Service fallback)
// ============================================================================

const generateTaskDescription = async ({ title, category, priority }) => {
  if (isGeminiConfigured()) {
    try {
      const prompt = [
        `Write a clear, concise, practical task description (around 70-120 words) for a productivity app.`,
        `Task Title: "${title}"`,
        `Category: ${category || 'General'}`,
        `Priority: ${priority || 'Medium'}`,
        `Include a brief objective and 3 short actionable checklist bullet points. Plain text only.`,
      ].join('\n');

      const description = await callGeminiAPI(prompt);
      return {
        description,
        provider: 'gemini',
        providerLabel: 'Google Gemini API',
        notice: 'Generated using Google Gemini API.',
      };
    } catch (error) {
      console.error('Gemini API description error:', error.message);
      return {
        description: mockGenerateDescription({ title, category, priority }),
        provider: 'mock',
        providerLabel: 'Mock AI Service',
        notice: 'Gemini API request failed; generated using documented Mock AI Service fallback.',
      };
    }
  }

  return {
    description: mockGenerateDescription({ title, category, priority }),
    provider: 'mock',
    providerLabel: 'Mock AI Service',
    notice: 'Generated using Mock AI Service (GEMINI_API_KEY not configured).',
  };
};

const generateTaskBreakdown = async ({ title, context }) => {
  if (isGeminiConfigured()) {
    try {
      const prompt = [
        `Break the following task into 5 to 8 clear, sequential, actionable steps for a developer or student.`,
        `Task: "${title}"`,
        context ? `Additional context: "${context}"` : '',
        `Return ONLY a numbered list of short steps, one step per line.`,
      ]
        .filter(Boolean)
        .join('\n');

      const text = await callGeminiAPI(prompt);
      const steps = parseStepsFromText(text);

      if (steps.length > 0) {
        return {
          steps,
          provider: 'gemini',
          providerLabel: 'Google Gemini API',
          notice: 'Generated using Google Gemini API.',
        };
      }
    } catch (error) {
      console.error('Gemini API breakdown error:', error.message);
      return {
        steps: mockGenerateBreakdown({ title }),
        provider: 'mock',
        providerLabel: 'Mock AI Service',
        notice: 'Gemini API request failed; generated using documented Mock AI Service fallback.',
      };
    }
  }

  return {
    steps: mockGenerateBreakdown({ title }),
    provider: 'mock',
    providerLabel: 'Mock AI Service',
    notice: 'Generated using Mock AI Service (GEMINI_API_KEY not configured).',
  };
};

const generateProductivitySuggestions = async (stats) => {
  const { counts, highPriorityPending, sampleOverdueTitles, samplePendingTitles } = stats;

  if (isGeminiConfigured()) {
    try {
      const prompt = [
        `You are a practical productivity coach inside a task management app.`,
        `Based on the user's current task metrics, give 3 to 4 concise, actionable suggestions.`,
        `Metrics: Total=${counts.total}, Completed=${counts.completed}, Pending=${counts.pending}, In Progress=${counts.inProgress}, Overdue=${counts.overdue}, Completion=${counts.completionPercentage}%, HighPriorityPending=${highPriorityPending}.`,
        sampleOverdueTitles.length ? `Sample overdue tasks: ${sampleOverdueTitles.join(', ')}` : '',
        samplePendingTitles.length ? `Sample pending tasks: ${samplePendingTitles.join(', ')}` : '',
        `Return ONLY valid JSON array with objects having "title" (short), "message" (1-2 sentences), and "type" (one of: warning, priority, focus, success, tip).`,
      ]
        .filter(Boolean)
        .join('\n');

      const raw = await callGeminiAPI(prompt);
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return {
            suggestions: parsed.slice(0, 5),
            provider: 'gemini',
            providerLabel: 'Google Gemini API',
            notice: 'Personalized insights generated using Google Gemini API.',
          };
        }
      }
    } catch (error) {
      console.error('Gemini API suggestions error:', error.message);
      return {
        suggestions: mockGenerateSuggestions(stats),
        provider: 'mock',
        providerLabel: 'Mock AI Service',
        notice: 'Gemini API request failed; generated using documented Mock AI Service fallback.',
      };
    }
  }

  return {
    suggestions: mockGenerateSuggestions(stats),
    provider: 'mock',
    providerLabel: 'Mock AI Service',
    notice: 'Generated using Mock AI Service (GEMINI_API_KEY not configured).',
  };
};

module.exports = {
  getAIStatus,
  generateTaskDescription,
  generateTaskBreakdown,
  generateProductivitySuggestions,
};
