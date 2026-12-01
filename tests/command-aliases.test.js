const assert = require('node:assert/strict');
const test = require('node:test');
const { validateCommandAliases, toSearchCommands } = require('../command-aliases');

const actions = ['prefs', 'dashboard', 'taskmgr'];

test('normalizes valid aliases and preserves only supported actions', () => {
  assert.deepEqual(validateCommandAliases([
    { id: 'my-settings', label: 'Open settings', trigger: '  my settings ', command: 'prefs' },
  ], actions), [
    { id: 'my-settings', label: 'Open settings', trigger: 'my settings', command: 'prefs' },
  ]);
});

test('rejects duplicate, reserved, oversized, and unsupported aliases', () => {
  assert.throws(() => validateCommandAliases([
    { id: 'first', label: 'Settings', trigger: 'my settings', command: 'prefs' },
    { id: 'second', label: 'Settings again', trigger: 'MY SETTINGS', command: 'prefs' },
  ], actions), /unique, non-reserved/);
  assert.throws(() => validateCommandAliases([
    { id: 'query-filter', label: 'Filter', trigger: 'type:app', command: 'prefs' },
  ], actions), /unique, non-reserved/);
  assert.throws(() => validateCommandAliases([
    { id: 'unsafe', label: 'Run a shell command', trigger: 'run shell', command: 'powershell' },
  ], actions), /Invalid command alias/);
  assert.throws(() => validateCommandAliases([
    { id: 'newline', label: 'Bad\nlabel', trigger: 'safe phrase', command: 'prefs' },
  ], actions), /Invalid command alias/);
  assert.throws(() => validateCommandAliases(new Array(21).fill({}), actions), /at most 20/);
});

test('exposes the alias trigger and safe built-in target to search', () => {
  const aliases = validateCommandAliases([
    { id: 'my-settings', label: 'Open settings', trigger: 'my settings', command: 'prefs' },
  ], actions);
  assert.deepEqual(toSearchCommands(aliases), [
    { id: 'alias-my-settings', title: 'Open settings', sub: 'Custom action · my settings', kw: 'my settings Open settings', action: 'prefs' },
  ]);
});
