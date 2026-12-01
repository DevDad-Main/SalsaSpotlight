const assert = require('node:assert/strict');
const test = require('node:test');
const { validateDashboardLayout } = require('../dashboard-layout');

const BREAKPOINTS = ['lg', 'md', 'sm', 'xs', 'xxs'];
const validLayouts = () => Object.fromEntries(
  BREAKPOINTS.map((breakpoint) => [breakpoint, [{ i: 'clock', x: 0, y: 0, w: 4, h: 2 }]])
);

test('validates responsive layouts and strips unrecognized widget fields', () => {
  const layouts = validLayouts();
  layouts.lg[0].unexpected = 'ignored';

  const result = validateDashboardLayout(layouts);

  assert.equal(result.lg[0].i, 'clock');
  assert.equal('unexpected' in result.lg[0], false);
  assert.deepEqual(result.md, layouts.md);
});

test('rejects missing and unsupported breakpoints', () => {
  const missing = validLayouts();
  delete missing.xxs;
  assert.throws(() => validateDashboardLayout(missing), /missing a responsive breakpoint/);

  const unsupported = validLayouts();
  unsupported.tablet = [];
  assert.throws(() => validateDashboardLayout(unsupported), /supported breakpoint layouts/);
});

test('rejects duplicate widgets and dimensions outside the grid', () => {
  const duplicates = validLayouts();
  duplicates.lg.push({ ...duplicates.lg[0] });
  assert.throws(() => validateDashboardLayout(duplicates), /duplicate dashboard widget/);

  const overflow = validLayouts();
  overflow.lg[0].x = 10;
  assert.throws(() => validateDashboardLayout(overflow), /dimensions exceed/);

  const invalidHeight = validLayouts();
  invalidHeight.lg[0].h = 0;
  assert.throws(() => validateDashboardLayout(invalidHeight), /dimensions exceed/);
});
