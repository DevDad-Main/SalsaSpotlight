const $ = (id) => document.getElementById(id);
const input = $('q'), list = $('list'), foot = $('foot'), app = $('app'), wrap = $('wrap'),
  details = $('details'), toastEl = $('toast'), keysOv = $('keys-ov'), filters = $('result-filters'),
  emptyState = $('empty-state');
let results = [], allResults = [], activeFilter = 'all', sel = 0, seq = 0, recents = true, detailsOpen = false;

const KEYS_HELP = [
  [['Enter'], 'Open selected result'],
  [['Ctrl', 'Enter'], 'Show in folder'],
  [['Ctrl', 'Shift', 'C'], 'Copy selected path or value'],
  [['Ctrl', 'P'], 'File properties'],
  [['Ctrl', 'I'], 'Details panel'],
  [['Ctrl', 'R'], 'Rebuild search index'],
  [['Ctrl', 'Shift', 'R'], 'Remove item from recents'],
  [['Ctrl', 'Shift', 'Delete'], 'Clear all recents'],
  [['↑', '↓', 'Tab'], 'Move selection'],
  [['Shift', 'Tab'], 'Move selection backwards'],
  [['Home'], 'Select first result'],
  [['End'], 'Select last result'],
  [['Page Up'], 'Move up one page'],
  [['Page Down'], 'Move down one page'],
  [['type:app'], 'Limit results to apps (also file, folder or exe)'],
  [['ext:pdf'], 'Filter by file extension; .exe and *.exe also work'],
  [['in:downloads'], 'Search within a folder or path'],
  [['*.png'], 'Use filename wildcards; /regex/ also works'],
  [['clip <text>'], 'Search clipboard history'],
  [['12 * 7'], 'Calculate and copy the result'],
  [['?'], 'Show this shortcut list'],
  [['Esc'], 'Close panel, then Spotlight'],
];

const svg = (body, color) => `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICONS = {
  folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', '#f5b942'),
  file: svg('<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>', '#9aa4c7'),
  app: svg('<rect x="4" y="4" width="16" height="16" rx="4"/>', '#8b95ff'),
  cmd: svg('<path d="M4 17l6-5-6-5M12 19h8"/>', '#5fd4a0'),
  calc: svg('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>', '#ff9a6b'),
  web: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', '#58b6ff'),
  clip: svg('<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h4"/>', '#c084fc'),
};
const TAGS = { app: 'App', folder: 'Folder', file: 'File', cmd: 'Command', calc: 'Calculator', web: 'Web', clip: 'Clipboard' };
const GROUPS = { calc: 'Calculator', app: 'Applications', cmd: 'Commands', folder: 'Folders', file: 'Files', clip: 'Clipboard', web: 'Web' };
const ORDER = Object.keys(GROUPS);
const FILTER_KIND = { app: 'apps', file: 'files', folder: 'files', cmd: 'actions', calc: 'actions', clip: 'clipboard', web: 'web' };
const displayResultTitle = (result, maxLength = 220) => result.kind === 'clip'
  ? window.spotlightDetailUtils.safeClipboardPreview(result.value, maxLength).text || 'Clipboard item'
  : result.title;

function arrange(r) {
  if (r.length < 2 || !input.value.trim()) return r;
  return [r[0], ...r.slice(1).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))];
}

function selectFilter(filter) {
  activeFilter = filter;
  results = activeFilter === 'all' ? allResults : allResults.filter((item) => FILTER_KIND[item.kind] === activeFilter);
  sel = 0;
  filters.querySelectorAll('.result-filter').forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  renderFilters();
  render();
}

function renderFilters() {
  const counts = { all: allResults.length, apps: 0, files: 0, actions: 0, clipboard: 0, web: 0 };
  allResults.forEach((item) => { counts[FILTER_KIND[item.kind]]++; });
  filters.hidden = allResults.length === 0;
  $('result-summary').textContent = `${results.length} ${results.length === 1 ? 'result' : 'results'}`;
  filters.querySelectorAll('.result-filter').forEach((button) => {
    const count = counts[button.dataset.filter] || 0;
    button.querySelector('span').textContent = String(count);
    button.hidden = button.dataset.filter !== 'all' && count === 0;
  });
}

function header(text) {
  const h = document.createElement('li');
  h.className = 'hdr';
  h.dataset.group = text.toLowerCase().replace(/\s+/g, '-');
  h.setAttribute('aria-hidden', 'true');
  h.textContent = text;
  return h;
}

// Highlight matched query letters in the title (Windhawk-style).
function hlNodes(title, rawQ) {
  const words = rawQ.toLowerCase().split(/\s+/)
    .filter((w) => w && !w.includes(':') && !w.includes('/'))
    .map((w) => w.replace(/[^a-z0-9]+/g, ''))
    .filter(Boolean);
  if (!words.length) return [document.createTextNode(title)];
  const lower = title.toLowerCase();
  const marks = new Set();
  for (const w of words) {
    const wm = [];
    let ti = 0, ok = true;
    for (const ch of w) {
      const idx = lower.indexOf(ch, ti);
      if (idx === -1) { ok = false; break; }
      wm.push(idx);
      ti = idx + 1;
    }
    if (ok) for (const i of wm) marks.add(i);
  }
  if (!marks.size) return [document.createTextNode(title)];
  const nodes = [];
  let buf = '', bufHl = false;
  const flush = () => {
    if (!buf) return;
    if (bufHl) {
      const b = document.createElement('b');
      b.className = 'hl';
      b.textContent = buf;
      nodes.push(b);
    } else nodes.push(document.createTextNode(buf));
    buf = '';
  };
  for (let i = 0; i < title.length; i++) {
    const hl = marks.has(i);
    if (buf && hl !== bufHl) flush();
    bufHl = hl;
    buf += title[i];
  }
  flush();
  return nodes;
}

function render() {
  list.replaceChildren();
  const hasTop = results.length > 0 && input.value.trim() && results[0].kind !== 'web';
  let lastGroup = '';
  results.forEach((r, i) => {
    const top = i === 0 && hasTop;
    const group = top ? 'Top Hit' : (recents && !input.value.trim() ? 'Frequently Used' : GROUPS[r.kind]);
    if (group !== lastGroup) { list.append(header(group)); lastGroup = group; }
    const li = document.createElement('li');
    li.className = 'row' + (i === sel ? ' sel' : '') + (top ? ' top' : '');
    li.id = `spotlight-result-${i}`;
    li.dataset.kind = r.kind;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
    li.setAttribute('aria-posinset', String(i + 1));
    li.setAttribute('aria-setsize', String(results.length));
    li.style.animationDelay = Math.min(i * 16, 128) + 'ms';
    const displayTitle = displayResultTitle(r, 90);
    const ico = document.createElement('div');
    ico.className = 'ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.innerHTML = ICONS[r.kind];
    if (r.kind === 'app' || r.kind === 'file') {
      window.api.icon(r.path).then((url) => {
        if (!url) return;
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
        img.addEventListener('load', () => {
          const minResolution = top ? 32 : 24;
          if (img.naturalWidth >= minResolution && img.naturalHeight >= minResolution) ico.replaceChildren(img);
        }, { once: true });
        img.addEventListener('error', () => console.warn('Could not render a search result icon.'), { once: true });
        img.src = url;
      }).catch((error) => console.warn('Could not load a search result icon.', error));
    }
    const txt = document.createElement('div');
    txt.className = 'txt';
    const t = document.createElement('div');
    t.className = 't';
    t.append(...hlNodes(displayTitle, input.value));
    const s = document.createElement('div');
    s.className = 's';
    s.textContent = r.sub || '';
    txt.append(t, s);
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = top ? '' : TAGS[r.kind];
    li.append(ico, txt, tag);
    li.addEventListener('mousemove', () => { if (sel !== i) { sel = i; mark(); } });
    li.addEventListener('click', () => run(false));
    list.append(li);
  });
  foot.hidden = results.length === 0;
  input.setAttribute('aria-expanded', String(results.length > 0));
  if (results.length) input.setAttribute('aria-activedescendant', `spotlight-result-${sel}`);
  else input.removeAttribute('aria-activedescendant');
  $('result-status').textContent = results.length
    ? `${results.length} ${results.length === 1 ? 'result' : 'results'}. Best match: ${displayResultTitle(results[0])}.`
    : input.value.trim() ? `No results for ${input.value.trim()}.` : 'Start typing to search.';
  emptyState.hidden = results.length > 0;
  $('empty-title').textContent = input.value.trim() ? 'No results found' : 'Start typing to search';
  $('empty-description').textContent = input.value.trim()
    ? `No matches for "${input.value.trim()}". Try a shorter query or check the spelling.`
    : 'Find apps, files, folders and commands, or calculate something.';
  $('empty-clear').hidden = !input.value.trim();
  if (detailsOpen) renderDetails();
}

function mark() {
  const rows = list.querySelectorAll('li.row');
  rows.forEach((li, i) => {
    li.classList.toggle('sel', i === sel);
    li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
  });
  rows[sel]?.scrollIntoView({ block: 'nearest' });
  if (results.length) input.setAttribute('aria-activedescendant', `spotlight-result-${sel}`);
  if (detailsOpen) renderDetails();
}

// Highlight the quick chip whose filter is currently active in the query
const chips = { apps: $('chip-apps'), folders: $('chip-folders'), files: $('chip-files'), calc: $('chip-calc') };
function updateChips() {
  const v = input.value.trim().toLowerCase();
  if (chips.apps) chips.apps.classList.toggle('on', v.startsWith('type:app'));
  if (chips.folders) chips.folders.classList.toggle('on', v.startsWith('type:folder'));
  if (chips.files) chips.files.classList.toggle('on', v.startsWith('type:file'));
  if (chips.calc) chips.calc.classList.toggle('on', /^\d/.test(v));
}

function run(reveal) {
  const r = results[sel];
  if (r) window.api.run(r, input.value, reveal);
}

function moveSelectionTo(index) {
  if (!results.length) return;
  sel = Math.max(0, Math.min(index, results.length - 1));
  mark();
}

async function update() {
  const my = ++seq;
  if (/^\s*(\?|keys|keybinds|shortcuts)\s*$/i.test(input.value)) {
    setKeysOpen(true);
    allResults = [];
    results = [];
    sel = 0;
    renderFilters();
    list.replaceChildren();
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    $('result-summary').textContent = '';
    $('result-status').textContent = 'Keyboard shortcuts.';
    emptyState.hidden = true;
    foot.hidden = true;
    return;
  }
  setKeysOpen(false);
  updateChips();
  const r = await window.api.search(input.value);
  if (my !== seq) return;
  allResults = arrange(r);
  if (activeFilter !== 'all' && !allResults.some((item) => FILTER_KIND[item.kind] === activeFilter)) activeFilter = 'all';
  sel = 0;
  results = activeFilter === 'all' ? allResults : allResults.filter((item) => FILTER_KIND[item.kind] === activeFilter);
  renderFilters();
  render();
}

// ---------- shortcuts overlay ----------
function setKeysOpen(open) {
  if (!open && keysOv.hidden) return;
  keysOv.hidden = !open;
  document.body.classList.toggle('keys', open);
  if (open) {
    if (detailsOpen) setDetails(false);
    renderKeys();
  } else wrap.style.removeProperty('--keys-panel-height');
}
function fitKeysPanel() {
  if (keysOv.hidden) return;
  const outerPadding = parseFloat(getComputedStyle(wrap).paddingTop) * 2;
  const panelStyle = getComputedStyle(keysOv);
  const panelBorder = parseFloat(panelStyle.borderTopWidth) + parseFloat(panelStyle.borderBottomWidth);
  const screenHeight = window.screen.availHeight || 860;
  const maxHeight = Math.max(200, Math.min(860, screenHeight - 24));
  const desiredHeight = keysOv.scrollHeight + outerPadding + panelBorder;
  wrap.style.setProperty('--keys-panel-height', `${Math.ceil(Math.min(desiredHeight, maxHeight))}px`);
}
function renderKeys() {
  const box = document.getElementById('ko-list');
  if (!box) return;
  if (!box.childElementCount) {
    KEYS_HELP.forEach(([combo, desc]) => {
      const row = document.createElement('div');
      row.className = 'ko-row';
      const k = document.createElement('div');
      k.className = 'ko-k';
      combo.forEach((part, i) => {
        if (i) {
          const plus = document.createElement('span');
          plus.className = 'plus';
          plus.textContent = '+';
          k.append(plus);
        }
        const kd = document.createElement('kbd');
        kd.textContent = part;
        k.append(kd);
      });
      const d = document.createElement('div');
      d.className = 'ko-d';
      d.textContent = desc;
      row.append(k, d);
      box.append(row);
    });
  }
  requestAnimationFrame(fitKeysPanel);
}

// ---------- details panel (Windhawk-style) ----------
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), 1400);
}

const fmtSize = (b) => {
  if (b == null) return null;
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0, n = b;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n < 10 && i ? n.toFixed(1) : Math.round(n)} ${u[i]}`;
};
const fmtDate = (ms) => {
  try { return new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); } catch { return null; }
};

function setDetails(open) {
  detailsOpen = open;
  document.body.classList.toggle('details', open);
  if (open) renderDetails();
}

function renderDetails() {
  const r = results[sel];
  details.replaceChildren();
  const h = document.createElement('div');
  h.className = 'd-h';
  h.textContent = 'Details';
  details.append(h);
  if (!r) {
    const empty = document.createElement('div');
    empty.className = 'd-empty';
    empty.textContent = 'No result selected.';
    details.append(empty);
    return;
  }
  const preview = document.createElement('div');
  preview.className = 'd-preview';
  const icon = document.createElement('div');
  icon.className = 'd-icon';
  icon.innerHTML = ICONS[r.kind] || ICONS.file;
  const name = document.createElement('div');
  name.className = 'd-name';
  name.textContent = displayResultTitle(r);
  const kind = document.createElement('div');
  kind.className = 'd-kind';
  kind.textContent = TAGS[r.kind] || r.kind;
  const heading = document.createElement('div');
  heading.className = 'd-preview-copy';
  heading.append(name, kind);
  preview.append(icon, heading);
  if (r.path && ['app', 'file', 'folder'].includes(r.kind)) {
    window.api.icon(r.path).then((url) => {
      if (!url || !detailsOpen || results[sel] !== r) return;
      const image = document.createElement('img');
      image.alt = '';
      image.draggable = false;
      image.src = url;
      icon.replaceChildren(image);
    }).catch((error) => console.warn('Could not load the details icon.', error));
  }
  if (r.kind === 'clip') {
    const safe = window.spotlightDetailUtils.safeClipboardPreview(r.value);
    const snippet = document.createElement('p');
    snippet.className = 'd-clip-preview';
    snippet.textContent = safe.text || 'Empty clipboard entry';
    if (safe.redacted) {
      snippet.dataset.redacted = 'true';
      snippet.title = 'Likely sensitive values are hidden in this preview.';
    }
    preview.append(snippet);
  }
  details.append(preview);

  const info = document.createElement('div');
  info.className = 'd-info';
  const row = (k, v) => {
    if (!v) return;
    const rw = document.createElement('div');
    rw.className = 'd-row';
    const kk = document.createElement('span');
    kk.textContent = k;
    const vv = document.createElement('span');
    vv.textContent = v;
    rw.append(kk, vv);
    info.append(rw);
  };

  const acts = document.createElement('div');
  acts.className = 'd-acts';
  const addAct = (label, kbd, fn, primary) => {
    const b = document.createElement('button');
    b.className = 'd-act' + (primary ? ' pri' : '');
    const lb = document.createElement('span');
    lb.textContent = label;
    const k = document.createElement('span');
    k.className = 'd-kbd';
    k.textContent = kbd;
    b.append(lb, k);
    b.onclick = fn;
    acts.append(b);
  };
  addAct('Open', 'Enter', () => run(false), true);
  if (r.path) {
    addAct('Show in folder', 'Ctrl+Enter', () => run(true));
    addAct('Copy path', 'Ctrl+Shift+C', () => copyPath());
    addAct('Properties', 'Ctrl+P', () => showProps());
  } else if (r.kind === 'calc' || r.kind === 'clip') addAct(r.kind === 'clip' ? 'Copy text' : 'Copy result', 'Ctrl+Shift+C', () => copyPath());
  if (r.path || r.cmd) addAct('Remove from recents', 'Ctrl+Shift+R', () => forgetRecent());
  details.append(acts);

  row('Kind', TAGS[r.kind]);
  if (!r.path && r.sub) row('Info', r.sub);
  if (r.kind === 'calc') row('Result', String(r.value ?? ''));
  if (r.kind === 'cmd' && r.cmd) row('Command', r.cmd);
  details.append(info);

  if (r.path) {
    const pending = document.createElement('div');
    pending.className = 'd-pending';
    pending.textContent = 'Reading file info…';
    details.append(pending);
    getFileInfo(r.path).then((fi) => {
      if (!detailsOpen || results[sel] !== r) return;
      if (!fi) {
        pending.textContent = 'File information is unavailable.';
        return;
      }
      pending.remove();
      row('Name', fi.name);
      row('Type', fi.isDir ? 'Folder' : fi.extension === '.lnk' ? 'Shortcut' : fi.extension === '.exe' ? 'Windows application' : fi.extension ? `${fi.extension.slice(1).toUpperCase()} file` : 'File');
      row('Location', fi.dir);
      if (fi.target) row('Opens', fi.target);
      row('Size', fmtSize(fi.size));
      row('Modified', fmtDate(fi.mtime));
      if (fi.isDir && fi.items?.length) {
        const folder = document.createElement('div');
        folder.className = 'd-folder-preview';
        const label = document.createElement('b');
        label.textContent = 'Inside this folder';
        const contents = document.createElement('ul');
        fi.items.forEach((entry) => {
          const item = document.createElement('li');
          item.textContent = `${entry.isDir ? 'Folder' : 'File'} · ${entry.name}`;
          contents.append(item);
        });
        if (fi.hasMoreItems) {
          const more = document.createElement('li');
          more.textContent = 'More items…';
          contents.append(more);
        }
        folder.append(label, contents);
        details.append(folder);
      }
    }).catch((error) => {
      if (!detailsOpen || results[sel] !== r) return;
      console.error('File details could not be loaded:', error);
      pending.textContent = 'File information could not be loaded.';
    });
  }
}

const fiCache = new Map();
function getFileInfo(p) {
  if (fiCache.has(p)) return Promise.resolve(fiCache.get(p));
  return window.api.fileInfo(p).then((fi) => {
    if (fi) fiCache.set(p, fi);
    return fi;
  });
}

function copyPath() {
  const r = results[sel];
  if (!r) return;
  const p = r.path || (r.kind === 'cmd' ? r.cmd : (r.kind === 'calc' || r.kind === 'clip' ? r.value : null)) || r.title;
  window.api.copyPath(String(p));
  toast('Copied');
}
function showProps() {
  const r = results[sel];
  if (r?.path) window.api.showProps(r.path);
}
function forgetRecent() {
  const r = results[sel];
  const key = r && (r.path || (r.cmd ? 'cmd:' + r.cmd : null));
  if (!key) return;
  window.api.forgetRecent(key);
  toast('Removed from recents');
  update();
}
function clearAllRecents() {
  window.api.clearRecents();
  toast('All recents cleared');
  update();
}
function reindexNow() {
  window.api.reindex();
  toast('Reindexing…');
}

input.addEventListener('input', update);
document.addEventListener('keydown', (e) => {
  const ctrl = e.ctrlKey || e.metaKey;
  const filterButton = e.target instanceof Element && e.target.closest('.result-filter');
  if (filterButton && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    selectFilter(filterButton.dataset.filter);
    return;
  }
  if (e.key === 'ArrowDown' && !filterButton) { sel = (sel + 1) % Math.max(results.length, 1); mark(); e.preventDefault(); }
  else if (e.key === 'ArrowUp' && !filterButton) { sel = (sel - 1 + results.length) % Math.max(results.length, 1); mark(); e.preventDefault(); }
  else if (e.key === 'Home' && !filterButton) { moveSelectionTo(0); e.preventDefault(); }
  else if (e.key === 'End' && !filterButton) { moveSelectionTo(results.length - 1); e.preventDefault(); }
  else if ((e.key === 'PageDown' || e.key === 'PageUp') && !filterButton) {
    const rowHeight = list.querySelector('.row')?.getBoundingClientRect().height || 52;
    const pageSize = Math.max(1, Math.floor((list.clientHeight - 20) / rowHeight));
    moveSelectionTo(sel + (e.key === 'PageDown' ? pageSize : -pageSize));
    e.preventDefault();
  }
  else if (e.key === 'Tab' && !filterButton) {
    if (results.length) sel = e.shiftKey ? (sel - 1 + results.length) % results.length : (sel + 1) % results.length;
    mark(); e.preventDefault();
  }
  else if (e.key === 'Enter' && !filterButton) run(e.ctrlKey);
  else if (e.key === 'Escape') {
    if (!keysOv.hidden) { setKeysOpen(false); input.value = ''; update(); }
    else if (detailsOpen) setDetails(false);
    else window.api.hide();
  }
  else if (ctrl && e.shiftKey && (e.key === 'C' || e.key === 'c')) { copyPath(); e.preventDefault(); }
  else if (ctrl && e.shiftKey && (e.key === 'R' || e.key === 'r')) { forgetRecent(); e.preventDefault(); }
  else if (ctrl && e.shiftKey && (e.key === 'Delete' || e.key === 'Backspace')) { clearAllRecents(); e.preventDefault(); }
  else if (ctrl && !e.shiftKey && (e.key === 'P' || e.key === 'p')) { showProps(); e.preventDefault(); }
  else if (ctrl && !e.shiftKey && (e.key === 'R' || e.key === 'r')) { reindexNow(); e.preventDefault(); }
  else if (ctrl && !e.shiftKey && (e.key === 'i' || e.key === 'I')) { setDetails(!detailsOpen); e.preventDefault(); }
});

// Quick shortcut chips
const setupChip = (id, query) => {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.onclick = (e) => {
    e.stopPropagation();
    input.value = query;
    input.focus();
    update();
  };
};
setupChip('chip-apps', 'type:app ');
setupChip('chip-folders', 'type:folder ');
setupChip('chip-files', 'type:file ');
setupChip('chip-calc', '12 * 5 + ');
filters.querySelectorAll('.result-filter').forEach((button) => {
  button.addEventListener('click', () => selectFilter(button.dataset.filter));
});
$('empty-clear').addEventListener('click', () => {
  input.value = '';
  update();
  input.focus();
});

new ResizeObserver(() => {
  const rect = wrap.getBoundingClientRect();
  window.api.resize(Math.ceil(rect.height), Math.ceil(rect.width), !keysOv.hidden);
  if (!keysOv.hidden) fitKeysPanel();
}).observe(wrap);
window.addEventListener('resize', fitKeysPanel);

function washFrom(hex) {
  try {
    let h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    if (Number.isNaN(n)) return 'rgba(139, 149, 255, 0.16)';
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.16)`;
  } catch { return 'rgba(139, 149, 255, 0.16)'; }
}

function applyPrefs(p) {
  const r = document.documentElement.style;
  const eff = p.spotlightEffect || 'solid';
  const acrylic = eff === 'acrylic';
  r.setProperty('--accent', p.accent);
  r.setProperty('--wash', washFrom(p.accent));
  r.setProperty('--lr', p.launcherRadius + 'px');
  r.setProperty('--lw', p.launcherWidth + 'px');
  r.setProperty('--ta', acrylic ? p.tint : 0.7 + p.tint * 0.28);
  r.setProperty('--pad', acrylic ? '0px' : '18px');
  r.setProperty('--sb', `${10 + (Number(p.spotlightBlur) || 50) * 0.6}px`);
  recents = p.search.recents;
  document.body.classList.toggle('rounded', !acrylic);
  document.body.classList.toggle('noshadow', !p.launcherShadow);
  document.body.classList.toggle('acrylic', acrylic);
  document.body.classList.toggle('noanim', !p.animations);
  document.body.classList.remove('eff-solid', 'eff-acrylic', 'eff-mica', 'eff-glass', 'eff-frosted', 'eff-aurora');
  document.body.classList.add(`eff-${eff}`);
  document.body.classList.remove('aur-accent', 'aur-amber', 'aur-emerald', 'aur-violet');
  document.body.classList.add(`aur-${['accent', 'amber', 'emerald', 'violet'].includes(p.auroraColor) ? p.auroraColor : 'accent'}`);
}
window.api.getState().then((s) => applyPrefs(s.prefs));
window.api.onState((s) => applyPrefs(s.prefs));

window.api.onShown(() => {
  if (detailsOpen) setDetails(false);
  app.classList.remove('pop');
  void app.offsetWidth;
  app.classList.add('pop');
  input.focus();
  input.select();
  if (input.value !== '') {
    input.value = '';
    update();
  } else if (!results.length) {
    update();
  }
});
update();
