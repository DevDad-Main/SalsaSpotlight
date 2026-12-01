const assert = require('node:assert/strict');
const test = require('node:test');
const { getWindowsSettingsActions, getWindowsSettingsCommands, getWindowsSettingsUri } = require('../windows-settings');

test('offers targeted Settings pages without expanding generic settings searches', () => {
  assert.deepEqual(getWindowsSettingsCommands('settings'), []);
  assert.deepEqual(getWindowsSettingsCommands(''), []);
  assert.deepEqual(getWindowsSettingsCommands('windows'), []);
  assert.deepEqual(getWindowsSettingsCommands('windows update').map((command) => command.id), ['winsettings-windowsupdate']);
  assert.deepEqual(getWindowsSettingsCommands('settings display').map((command) => command.id), ['winsettings-display']);
  const commands = getWindowsSettingsCommands('display');
  assert.ok(commands.some((command) => command.id === 'winsettings-display' && command.title === 'Display & brightness'));
  assert.ok(commands.every((command) => command.sub.startsWith('Windows Settings · ')));
});

test('maps only known built-in actions to Windows Settings URIs', () => {
  const actions = getWindowsSettingsActions();
  assert.ok(actions.includes('winsettings-windowsupdate'));
  assert.equal(getWindowsSettingsUri('winsettings-windowsupdate'), 'ms-settings:windowsupdate');
  assert.equal(getWindowsSettingsUri('winsettings-https://example.com'), null);
});
