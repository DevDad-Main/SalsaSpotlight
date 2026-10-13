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
  dashboardWin = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1200, minHeight: 800,
    frame: false, transparent: true, resizable: true, skipTaskbar: false,
    hasShadow: true, show: false,
    focusable: true, webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  dashboardWin.setMenu(null);
  dashboardWin.loadFile(path.join(__dirname, 'dist', 'renderer', 'dashboard.html'));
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