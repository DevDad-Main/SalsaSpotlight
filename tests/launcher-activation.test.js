const assert = require('node:assert/strict');
const test = require('node:test');
const { activateWindow } = require('../launcher-activation');

function fakeWindow(visible, destroyed = false) {
  const calls = [];
  return {
    calls,
    isDestroyed: () => destroyed,
    isVisible: () => visible,
    focus: () => calls.push('focus'),
    moveTop: () => calls.push('moveTop'),
  };
}

test('activating a visible launcher focuses it without reopening it', () => {
  const window = fakeWindow(true);
  let showCount = 0;

  assert.equal(activateWindow(window, () => { showCount++; }), false);
  assert.equal(showCount, 0);
  assert.deepEqual(window.calls, ['focus', 'moveTop']);
});

test('activating a hidden launcher shows it once', () => {
  const window = fakeWindow(false);
  let shownWindow;

  assert.equal(activateWindow(window, (target) => { shownWindow = target; }), true);
  assert.equal(shownWindow, window);
});

test('activating a destroyed or missing launcher does nothing', () => {
  let showCount = 0;

  assert.equal(activateWindow(null, () => { showCount++; }), false);
  assert.equal(activateWindow(fakeWindow(false, true), () => { showCount++; }), false);
  assert.equal(showCount, 0);
});
