const fs = require('node:fs/promises');

let writeSequence = 0;

async function writeSettingsAtomically(filePath, settings) {
  const temporaryPath = `${filePath}.${process.pid}.${++writeSequence}.tmp`;
  const serialized = JSON.stringify(settings);
  await fs.writeFile(temporaryPath, serialized, { encoding: 'utf8', flag: 'wx' });
  await fs.rename(temporaryPath, filePath);
}

module.exports = { writeSettingsAtomically };
