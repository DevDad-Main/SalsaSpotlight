const assert = require('node:assert/strict');
const test = require('node:test');
const { safeClipboardPreview } = require('../renderer/detail-utils');

test('redacts common credentials, bearer tokens, card numbers, and email addresses', () => {
  const preview = safeClipboardPreview('{"password":"hunter2"} Bearer abc123 ghp_123456789012345678901234567890 user@example.com 4111 1111 1111 1111');
  assert.equal(preview.redacted, true);
  assert.doesNotMatch(preview.text, /hunter2|abc123|ghp_123456789012345678901234567890|user@example\.com|4111/);
  assert.match(preview.text, /\[hidden\]/);
});

test('keeps ordinary clipboard text readable and limits preview length', () => {
  assert.deepEqual(safeClipboardPreview('  hello   world  '), { text: 'hello world', redacted: false });
  const preview = safeClipboardPreview('a'.repeat(240), 30);
  assert.equal(preview.text.length, 30);
  assert.equal(preview.redacted, false);
});
