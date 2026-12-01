export function updateWidgetWithArrow(item, key, resize, columns) {
  const horizontal = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
  const vertical = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0;
  if (!horizontal && !vertical) return item;

  if (resize) {
    const minW = item.minW ?? 1;
    const maxW = Math.max(minW, Math.min(item.maxW ?? columns, columns - item.x));
    return {
      ...item,
      w: Math.max(minW, Math.min(maxW, item.w + horizontal)),
      h: Math.max(item.minH ?? 1, item.h + vertical),
    };
  }

  return {
    ...item,
    x: Math.max(0, Math.min(columns - item.w, item.x + horizontal)),
    y: Math.max(0, item.y + vertical),
  };
}
