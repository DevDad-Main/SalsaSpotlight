const CURRENT_SETTINGS_SCHEMA = 1;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function migrateSettings(value) {
  if (!isObject(value)) throw new TypeError('Settings root must be an object');
  const schemaVersion = value.schemaVersion === undefined ? 0 : value.schemaVersion;
  if (!Number.isSafeInteger(schemaVersion) || schemaVersion < 0) {
    throw new TypeError('Settings schema version must be a non-negative integer');
  }
  if (schemaVersion > CURRENT_SETTINGS_SCHEMA) {
    const error = new Error(`Settings schema ${schemaVersion} is newer than supported schema ${CURRENT_SETTINGS_SCHEMA}`);
    error.code = 'SETTINGS_SCHEMA_UNSUPPORTED';
    throw error;
  }

  const migrated = { ...value, schemaVersion: CURRENT_SETTINGS_SCHEMA };
  if (value.prefs !== undefined) {
    if (!isObject(value.prefs)) throw new TypeError('Settings prefs must be an object');
    const prefs = { ...value.prefs };
    if (schemaVersion === 0) {
      if (prefs.v !== 2) prefs.widgetMode = 'desktop';
      if (!prefs.spotlightEffect && prefs.spotlightStyle === 'acrylic') {
        prefs.spotlightEffect = 'acrylic';
      }
      if (isObject(prefs.clock) && prefs.clock.analog && !prefs.clock.style) {
        const widgetOpts = isObject(prefs.widgetOpts) ? { ...prefs.widgetOpts } : {};
        const clock = isObject(widgetOpts.clock) ? { ...widgetOpts.clock } : {};
        clock.style = 'analog';
        widgetOpts.clock = clock;
        prefs.widgetOpts = widgetOpts;
      }
    }
    migrated.prefs = prefs;
  }

  return migrated;
}

module.exports = { CURRENT_SETTINGS_SCHEMA, migrateSettings };
