const fs = require('node:fs/promises');
const fsSync = require('node:fs');

let writeSequence = 0;
let backupSequence = 0;

async function writeSettingsAtomically(filePath, settings) {
  const temporaryPath = `${filePath}.${process.pid}.${++writeSequence}.tmp`;
  const serialized = JSON.stringify(settings);
  await fs.writeFile(temporaryPath, serialized, { encoding: 'utf8', flag: 'wx' });
  await fs.rename(temporaryPath, filePath);
}

function backupSettingsFile(filePath) {
  const backupPath = `${filePath}.corrupt-${Date.now()}-${process.pid}-${++backupSequence}.bak`;
  fsSync.copyFileSync(filePath, backupPath, fsSync.constants.COPYFILE_EXCL);
  return backupPath;
}

module.exports = { backupSettingsFile, writeSettingsAtomically };
