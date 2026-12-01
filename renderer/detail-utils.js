(function (root) {
  function safeClipboardPreview(value, maxLength = 220) {
    let text = String(value ?? '');
    let redacted = false;
    const replace = (pattern, replacement) => {
      text = text.replace(pattern, (...args) => {
        redacted = true;
        return typeof replacement === 'function' ? replacement(...args) : replacement;
      });
    };

    replace(/["']?\b(password|passwd|passphrase|secret|token|api[_ -]?key|access[_ -]?token|client[_ -]?secret)\b["']?\s*([:=])\s*("[^"]*"|'[^']*'|[^,\r\n;}]+)/gi,
      (_match, key, separator) => `${key}${separator}[hidden]`);
    replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [hidden]');
    replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, '[token hidden]');
    replace(/\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{30,}|AKIA[0-9A-Z]{16})\b/g, '[token hidden]');
    replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[private key hidden]');
    replace(/\b(?:\d[ -]*?){13,19}\b/g, (match) => {
      const digits = match.replace(/\D/g, '');
      return digits.length >= 13 && digits.length <= 19 ? '[number hidden]' : match;
    });
    replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email hidden]');

    text = text.replace(/\s+/g, ' ').trim();
    if (text.length > maxLength) text = `${text.slice(0, maxLength - 1).trimEnd()}…`;
    return { text, redacted };
  }

  const api = { safeClipboardPreview };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.spotlightDetailUtils = api;
})(globalThis);
