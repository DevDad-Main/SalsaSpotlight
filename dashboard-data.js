const PHOTO_EXTENSIONS = new Set(['.avif', '.bmp', '.gif', '.jpeg', '.jpg', '.png', '.webp']);

function isSupportedPhotoFile(name) {
  if (typeof name !== 'string') return false;
  const extension = name.slice(name.lastIndexOf('.')).toLowerCase();
  return PHOTO_EXTENSIONS.has(extension);
}

function validateDashboardTasks(value) {
  if (!Array.isArray(value) || value.length > 100) {
    throw new TypeError('Dashboard tasks must be an array of at most 100 items');
  }

  const ids = new Set();
  return value.map((task) => {
    if (!task || typeof task !== 'object' || Array.isArray(task)
      || typeof task.id !== 'string' || !task.id || task.id.length > 80 || ids.has(task.id)
      || typeof task.text !== 'string' || !task.text.trim() || task.text.length > 300
      || typeof task.done !== 'boolean') {
      throw new TypeError('Invalid dashboard task');
    }
    ids.add(task.id);
    return { id: task.id, text: task.text.trim(), done: task.done };
  });
}

function validateDashboardWidgetOptions(widgetId, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Widget settings must be an object');
  }

  const booleanOptions = {
    clock: ['h24', 'seconds', 'analog'],
    calendar: ['mondayFirst'],
    system: ['graph', 'battery', 'info', 'gpu'],
  };
  const allowed = {
    weather: ['city', 'units'],
    clock: [...booleanOptions.clock, 'timeZone'],
    calendar: booleanOptions.calendar,
    system: [...booleanOptions.system, 'refreshMs'],
    tasks: ['maxItems'],
  }[widgetId];
  if (!allowed || Object.keys(value).some((key) => !allowed.includes(key))) {
    throw new TypeError(`Unsupported settings for dashboard widget "${widgetId}"`);
  }

  const clean = {};
  for (const [key, option] of Object.entries(value)) {
    if (booleanOptions[widgetId]?.includes(key)) {
      if (typeof option !== 'boolean') throw new TypeError(`Widget setting "${key}" must be boolean`);
      clean[key] = option;
    } else if (widgetId === 'weather' && key === 'city') {
      if (typeof option !== 'string' || option.length > 100) throw new TypeError('Weather city must be at most 100 characters');
      clean.city = option.trim();
    } else if (widgetId === 'weather' && key === 'units') {
      if (option !== 'c' && option !== 'f') throw new TypeError('Weather units must be c or f');
      clean.units = option;
    } else if (widgetId === 'clock' && key === 'timeZone') {
      if (typeof option !== 'string' || option.length > 80) throw new TypeError('Clock time zone must be at most 80 characters');
      const timeZone = option.trim() || 'local';
      if (timeZone !== 'local') {
        try {
          new Intl.DateTimeFormat('en-US', { timeZone });
        } catch {
          throw new TypeError('Clock time zone must be a valid IANA time zone');
        }
      }
      clean.timeZone = timeZone;
    } else if (widgetId === 'system' && key === 'refreshMs') {
      if (!Number.isInteger(option) || option < 1500 || option > 60000) {
        throw new TypeError('System refresh interval must be between 1500 and 60000 milliseconds');
      }
      clean.refreshMs = option;
    } else if (widgetId === 'tasks' && key === 'maxItems') {
      if (!Number.isInteger(option) || option < 1 || option > 100) {
        throw new TypeError('Reminder limit must be between 1 and 100');
      }
      clean.maxItems = option;
    }
  }
  return clean;
}

module.exports = { isSupportedPhotoFile, validateDashboardTasks, validateDashboardWidgetOptions };
