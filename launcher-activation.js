function activateWindow(window, show) {
  if (!window || window.isDestroyed()) return false;
  if (window.isVisible()) {
    window.focus();
    window.moveTop();
    return false;
  }
  show(window);
  return true;
}

module.exports = { activateWindow };
