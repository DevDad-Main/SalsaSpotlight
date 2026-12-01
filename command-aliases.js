function validateCommandAliases(value, supportedActions) {
  if (!Array.isArray(value) || value.length > 20) {
    throw new TypeError('Command aliases must be an array of at most 20 items');
  }
  const allowedActions = new Set(supportedActions);
  const ids = new Set();
  const triggers = new Set();
  return value.map((alias) => {
    if (!alias || typeof alias !== 'object' || Array.isArray(alias)
      || typeof alias.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/i.test(alias.id) || ids.has(alias.id)
      || typeof alias.label !== 'string' || !alias.label.trim() || alias.label.trim().length > 48 || /[\u0000-\u001f\u007f]/.test(alias.label)
      || typeof alias.trigger !== 'string' || alias.trigger.trim().length < 2 || alias.trigger.trim().length > 40
      || typeof alias.command !== 'string' || !allowedActions.has(alias.command)) {
      throw new TypeError('Invalid command alias');
    }

    const trigger = alias.trigger.trim();
    const normalizedTrigger = trigger.toLowerCase();
    if (triggers.has(normalizedTrigger)
      || /[\u0000-\u001f\u007f*?]/.test(trigger)
      || /(^|\s)(type|kind|ext|in|path):/i.test(trigger)
      || /(^|\s)(?:\.\w{1,8}|\*\.?\w{1,8})(?=\s|$)/i.test(trigger)
      || /^\/.+\/$/.test(trigger)
      || normalizedTrigger === 'clip' || normalizedTrigger.startsWith('clip ')) {
      throw new TypeError('Command aliases must have unique, non-reserved triggers');
    }

    ids.add(alias.id);
    triggers.add(normalizedTrigger);
    return {
      id: alias.id,
      label: alias.label.trim(),
      trigger,
      command: alias.command,
    };
  });
}

function toSearchCommands(aliases) {
  return aliases.map((alias) => ({
    id: `alias-${alias.id}`,
    title: alias.label,
    sub: `Custom action · ${alias.trigger}`,
    kw: `${alias.trigger} ${alias.label}`,
    action: alias.command,
  }));
}

module.exports = { validateCommandAliases, toSearchCommands };
