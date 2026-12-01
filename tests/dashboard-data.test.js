const assert = require('node:assert/strict');
const test = require('node:test');
const { isSupportedPhotoFile, validateDashboardTasks, validateDashboardWidgetOptions } = require('../dashboard-data');

test('accepts supported local photo extensions case-insensitively', () => {
  assert.equal(isSupportedPhotoFile('holiday.JpEg'), true);
  assert.equal(isSupportedPhotoFile('wallpaper.avif'), true);
  assert.equal(isSupportedPhotoFile('notes.txt'), false);
  assert.equal(isSupportedPhotoFile('no-extension'), false);
});

test('normalizes valid reminder data and rejects invalid or duplicate tasks', () => {
  assert.deepEqual(
    validateDashboardTasks([{ id: 'one', text: '  Buy milk  ', done: false }]),
    [{ id: 'one', text: 'Buy milk', done: false }]
  );
  assert.throws(
    () => validateDashboardTasks([{ id: 'one', text: 'A', done: false }, { id: 'one', text: 'B', done: true }]),
    /Invalid dashboard task/
  );
  assert.throws(() => validateDashboardTasks([{ id: 'one', text: ' ', done: false }]), /Invalid dashboard task/);
});

test('validates dashboard widget options before persistence', () => {
  assert.deepEqual(validateDashboardWidgetOptions('weather', { city: '  London ', units: 'f' }), {
    city: 'London',
    units: 'f',
  });
  assert.equal(validateDashboardWidgetOptions('clock', { timeZone: 'Europe/London' }).timeZone, 'Europe/London');
  assert.throws(() => validateDashboardWidgetOptions('clock', { timeZone: 'not/a-zone' }), /valid IANA time zone/);
  assert.throws(() => validateDashboardWidgetOptions('system', { refreshMs: 200 }), /between 1500 and 60000/);
  assert.throws(() => validateDashboardWidgetOptions('photos', { folder: 'C:\\private' }), /Unsupported settings/);
});
