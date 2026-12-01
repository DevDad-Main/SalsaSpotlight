const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { backupSettingsFile, writeSettingsAtomically } = require('../settings-storage');

test('atomically replaces settings without leaving a temporary file', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'spotlight-settings-'));
  const filePath = path.join(directory, 'settings.json');

  try {
    await fs.writeFile(filePath, JSON.stringify({ oldValue: true }));
    await writeSettingsAtomically(filePath, { prefs: { theme: 'dark' } });

    assert.deepEqual(JSON.parse(await fs.readFile(filePath, 'utf8')), { prefs: { theme: 'dark' } });
    assert.deepEqual(await fs.readdir(directory), ['settings.json']);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('preserves unreadable settings in a unique backup before recovery', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'spotlight-settings-'));
  const filePath = path.join(directory, 'settings.json');
  const corruptContents = '{"prefs":';

  try {
    await fs.writeFile(filePath, corruptContents);
    const backupPath = backupSettingsFile(filePath);

    assert.match(path.basename(backupPath), /^settings\.json\.corrupt-\d+-\d+-\d+\.bak$/);
    assert.equal(await fs.readFile(filePath, 'utf8'), corruptContents);
    assert.equal(await fs.readFile(backupPath, 'utf8'), corruptContents);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
