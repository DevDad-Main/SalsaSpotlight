const { app, BrowserWindow, globalShortcut, ipcMain, shell, screen, Tray, Menu, nativeImage, clipboard, nativeTheme, net, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { Worker } = require('worker_threads');
const { spawn, execFile } = require('child_process');
const { autoUpdater } = require('electron-updater');
const startupBatch = require('./startup-batch');

const STARTUP_STABLE_RUN_MS = 10 * 60 * 1000;
let startupStableTimer;
function scheduleStartupStableClear() {
  clearTimeout(startupStableTimer);
  startupStableTimer = null;
  const counterPath = startupBatch.defaultCounterPath();
  if (!startupBatch.readFailedStarts(counterPath)) return;
  startupStableTimer = setTimeout(() => {
    startupBatch.clearFailedStarts(counterPath);
  }, STARTUP_STABLE_RUN_MS);
}

let updateReady = null;
const updateInfo = { status: 'idle', latest: null, percent: 0, error: '', checkedAt: 0 };
if (!app.requestSingleInstanceLock()) app.quit();

function logError(e) {
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'error.log'), `${new Date().toISOString()} ${e?.stack || e}\n`); } catch { /* ignore */ }
}

let errorTimes = [];
process.on('uncaughtException', (e) => {
  logError(e);
  const now = Date.now();
  errorTimes = errorTimes.filter((t) => now - t < 10000).concat(now);
  if (errorTimes.length >= 5) app.exit(1);
});
process.on('unhandledRejection', logError);

const WIDTH = 700;
const ENGINES = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  brave: 'https://search.brave.com/search?q=',
};

const DEFAULTS = {
  v: 2,
  hotkey: 'Alt+Space',
  spotlightStyle: 'rounded',
  peekKey: 'Alt+W',
  launchAtLogin: false,
  theme: 'system',
  accent: '#8b95ff',
  widgetRadius: 28,
  widgetBorder: true,
  widgetShadow: true,
  snapToGrid: true,
  gridCollisions: true,
  autoScale: true,
  launcherRadius: 22,
  launcherWidth: 700,
  launcherTop: 20,
  launcherShadow: true,
  arrangeAnchor: 'top-right',
  tint: 0.45,
  animations: true,
  clipboard: true,
  widgetMode: 'top',
  widgetOpacity: 0.9,
  widgetScale: 1,
  search: { apps: true, files: true, folders: true, calc: true, commands: true, web: true, recents: true, maxResults: 8, engine: 'google' },
  widgetOpts: {
    clock: { h24: false, seconds: true, analog: false },
    worldclock: { zones: 'America/New_York,Europe/London,Asia/Tokyo' },
    weather: { city: 'auto', units: 'c' },
    system: { graph: true, battery: true, info: true, gpu: true },
    specs: { host: true, user: true, os: true, cpu: true, gpu: true, ram: true, screen: true, ip: true, uptime: true, rig: true },
    calendar: { mondayFirst: true },
    countdown: { title: 'New Year', date: '2027-01-01' },
  },
};

let win, tray, settingsWin, dashboardWin, quitting = false;
let items = [];
let settings = { usage: {}, widgets: {} };
let prefs = structuredClone(DEFAULTS);

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(t, s) {
  for (const k of Object.keys(s)) {
    if (isObj(s[k]) && isObj(t[k])) merge(t[k], s[k]); else if (k in t) t[k] = s[k];
  }
  return t;
}
function loadSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(settingsFile(), 'utf8'));
    settings = { usage: raw.usage || {}, widgets: raw.widgets || {} };
    if (raw.prefs) merge(prefs, raw.prefs);
    if (raw.prefs?.v !== 2) prefs.widgetMode = 'top';
  } catch { /* first run */ }
  prefs.launchAtLogin = app.getLoginItemSettings().openAtLogin;
}
let saveTimer;
function saveSettings() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(settingsFile(), JSON.stringify({ ...settings, prefs }), () => {}), 300);
}

const state = () => ({
  update: { ...updateInfo, version: app.getVersion(), packaged: app.isPackaged },
  prefs,
  poller: false,
});
function broadcastState() {
  const s = state();
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('state', s);
}

function setPref(key, val) {
  const parts = key.split('.');
  let o = prefs;
  for (const p of parts.slice(0, -1)) { o = o[p]; if (!isObj(o)) return; }
  const last = parts[parts.length - 1];
  if (!(last in o)) return;
  o[last] = val;
  saveSettings();
  onPref(key);
  broadcastState();
}

function onPref(key) {
  if (key === 'hotkey' || key === 'peekKey') registerKeys();
  else if (key === 'theme') nativeTheme.themeSource = prefs.theme;
  else if (key === 'spotlightStyle') { const old = win; createWindow(); old.destroy(); }
  else if (key === 'launcherWidth') win.setContentSize(winWidth(), win.getContentSize()[1]);
  else if (key === 'clipboard') clipTimerSet();
  else if (key === 'launchAtLogin') app.setLoginItemSettings({ openAtLogin: !!prefs.launchAtLogin });
}

let indexing = false;
function startIndex() {
  if (indexing) return;
  indexing = true;
  const target = [];
  const w = new Worker(path.join(__dirname, 'indexer.js'), {
    workerData: { home: os.homedir(), appdata: process.env.APPDATA, programData: process.env.ProgramData },
  });
  w.on('message', (m) => {
    if (m.batch) for (const [n, p, k] of m.batch) { const l = n.toLowerCase(); target.push({ n, l, c: l.replace(/[^a-z0-9]/g, ''), p, k }); }
    if (m.done) { items = target; indexing = false; w.terminate(); }
  });
  w.on('error', () => { indexing = false; });
}

let clipHistory = [], lastClip = '', clipTimer;
function clipTimerSet() {
  clearInterval(clipTimer);
  if (!prefs.clipboard) { clipHistory = []; lastClip = ''; return; }
  let failures = 0;
  clipTimer = setInterval(() => {
    try {
      const raw = clipboard.readText();
      if (typeof raw !== 'string' || !raw || raw === lastClip || raw.length > 5000) return;
      lastClip = raw;
      const t = raw.replace(/\0/g, '').replace(/[\uD800-\uDFFF]/g, '');
      clipHistory = [t, ...clipHistory.filter((x) => x !== t)].slice(0, 30);
    } catch (e) {
      logError(e);
      if (++failures >= 3) clearInterval(clipTimer);
    }
  }, 700);
}

const PAD = () => (prefs.spotlightStyle === 'rounded' ? 18 : 0);
const winWidth = () => prefs.launcherWidth + PAD() * 2;
let launcherHeight = 70;

function createWindow() {
  const rounded = prefs.spotlightStyle === 'rounded';
  win = new BrowserWindow({
    width: winWidth(), height: 70 + PAD() * 2, show: false, frame: false, resizable: false, skipTaskbar: true, alwaysOnTop: true,
    ...(rounded ? { transparent: true, hasShadow: false } : { backgroundMaterial: 'acrylic', roundedCorners: true, thickFrame: false }),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false },
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.on('blur', () => win.hide());
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); win.hide(); } });
}

function toggle() {
  if (win.isVisible()) return win.hide();
  const d = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const h = Math.max(70 + PAD() * 2, launcherHeight);
  win.setContentSize(winWidth(), h);
  win.setPosition(Math.round(d.x + (d.width - winWidth()) / 2), Math.round(d.y + d.height * (prefs.launcherTop / 100) - PAD()));
  win.show();
  win.focus();
  win.webContents.send('shown');
}

function openDashboard() {
  if (dashboardWin) {
    dashboardWin.show();
    dashboardWin.focus();
    return;
  }
  const isDev = !app.isPackaged;
  const dashboardPath = isDev 
    ? path.join(__dirname, 'src', 'renderer', 'dashboard.html')
    : path.join(__dirname, 'dist', 'renderer', 'dashboard.html');
  
  dashboardWin = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1200, minHeight: 800,
    frame: false, transparent: true, resizable: true, skipTaskbar: false,
    hasShadow: true, show: false,
    focusable: true, webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  dashboardWin.setMenu(null);
  dashboardWin.loadFile(dashboardPath);
  dashboardWin.once('ready-to-show', () => dashboardWin.show());
  dashboardWin.on('closed', () => { dashboardWin = null; });
}

function openSettings(page) {
  const target = typeof page === 'string' ? page : null;
  if (settingsWin) { settingsWin.show(); settingsWin.focus(); if (target) settingsWin.webContents.send('goto', target); return; }
  settingsWin = new BrowserWindow({
    width: 900, height: 660, minWidth: 740, minHeight: 520, backgroundMaterial: 'mica',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#00000000', symbolColor: nativeTheme.shouldUseDarkColors ? '#ffffff' : '#000000', height: 38 },
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  settingsWin.setMenu(null);
  settingsWin.loadFile(path.join(__dirname, 'renderer', 'settings.html'), { query: target ? { page: target } : {} });
  settingsWin.on('closed', () => { settingsWin = null; });
}