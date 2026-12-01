const SETTINGS_PAGES = [
  { id: 'display', title: 'Display & brightness', section: 'System', keywords: 'screen monitor resolution night light' },
  { id: 'sound', title: 'Sound settings', section: 'System', keywords: 'audio volume microphone speakers' },
  { id: 'network-wifi', title: 'Network & Wi-Fi', section: 'Network & internet', keywords: 'internet wireless ethernet connection' },
  { id: 'bluetooth', title: 'Bluetooth & devices', section: 'Devices', keywords: 'headphones mouse keyboard pair' },
  { id: 'personalization', title: 'Personalization', section: 'Personalization', keywords: 'wallpaper background colors themes lock screen' },
  { id: 'appsfeatures', title: 'Installed apps', section: 'Apps', keywords: 'programs uninstall default apps startup' },
  { id: 'yourinfo', title: 'Accounts', section: 'Accounts', keywords: 'user profile sign in email' },
  { id: 'dateandtime', title: 'Date & time', section: 'Time & language', keywords: 'clock timezone region language' },
  { id: 'easeofaccess', title: 'Accessibility settings', section: 'Accessibility', keywords: 'accessibility narrator magnifier captions high contrast' },
  { id: 'privacy', title: 'Privacy & security', section: 'Privacy & security', keywords: 'permissions camera microphone location' },
  { id: 'windowsupdate', title: 'Windows Update', section: 'Windows Update', keywords: 'updates upgrade restart drivers' },
  { id: 'storagesense', title: 'Storage settings', section: 'System', keywords: 'disk space cleanup drives files' },
  { id: 'about', title: 'About this PC', section: 'System', keywords: 'device computer hardware version specifications' },
];

const SETTINGS_BY_ACTION = new Map(SETTINGS_PAGES.map((page) => [
  `winsettings-${page.id}`,
  { ...page, uri: `ms-settings:${page.id}` },
]));
const GENERIC_SETTINGS_QUERY = /^(?:(?:windows|win)\s+)?settings?$/i;

function getWindowsSettingsCommands(query) {
  const normalized = String(query || '').trim().toLowerCase();
  if (!normalized || /^(?:win(?:dows)?)$/.test(normalized) || GENERIC_SETTINGS_QUERY.test(normalized)) return [];
  const topicQuery = normalized
    .replace(/^(?:(?:windows|win)\s+)?settings?\s+/, '')
    .replace(/^(?:windows|win)\s+/, '')
    .replace(/\s+settings?$/, '')
    .trim();
  if (!topicQuery) return [];
  return SETTINGS_PAGES.filter((page) => {
    const searchable = `${page.id} ${page.title} ${page.section} ${page.keywords}`.toLowerCase().split(/[\s&-]+/);
    return topicQuery.split(/\s+/).every((word) => searchable.some((token) => token.includes(word)));
  }).map((page) => ({
    id: `winsettings-${page.id}`,
    title: page.title,
    sub: `Windows Settings · ${page.section}`,
    kw: `settings ${page.title} ${page.section} ${page.keywords}`,
  }));
}

function getWindowsSettingsUri(action) {
  return SETTINGS_BY_ACTION.get(String(action))?.uri || null;
}

function getWindowsSettingsActions() {
  return [...SETTINGS_BY_ACTION.keys()];
}

module.exports = { getWindowsSettingsActions, getWindowsSettingsCommands, getWindowsSettingsUri };
