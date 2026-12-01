const assert = require('node:assert/strict');
const test = require('node:test');
const { CURRENT_SETTINGS_SCHEMA, migrateSettings } = require('../settings-migrations');

test('migrates legacy preferences and preserves unrelated settings', () => {
  const legacy = {
    pinnedApps: ['editor'],
    prefs: {
      v: 1,
      widgetMode: 'top',
      spotlightStyle: 'acrylic',
      clock: { analog: true },
    },
  };
  const migrated = migrateSettings(legacy);

  assert.equal(migrated.schemaVersion, CURRENT_SETTINGS_SCHEMA);
  assert.deepEqual(migrated.pinnedApps, ['editor']);
  assert.equal(migrated.prefs.widgetMode, 'desktop');
  assert.equal(migrated.prefs.spotlightEffect, 'acrylic');
  assert.equal(migrated.prefs.widgetOpts.clock.style, 'analog');
  assert.equal(legacy.schemaVersion, undefined);
  assert.equal(legacy.prefs.spotlightEffect, undefined);
});

test('keeps current-schema settings unchanged apart from normalized version', () => {
  const current = {
    schemaVersion: CURRENT_SETTINGS_SCHEMA,
    prefs: { v: 2, widgetMode: 'top', spotlightStyle: 'acrylic' },
  };
  assert.deepEqual(migrateSettings(current), current);
});

test('rejects settings created by a newer schema', () => {
  assert.throws(
    () => migrateSettings({ schemaVersion: CURRENT_SETTINGS_SCHEMA + 1 }),
    { code: 'SETTINGS_SCHEMA_UNSUPPORTED' }
  );
});
