import test from 'node:test';
import assert from 'node:assert/strict';
import { updateWidgetWithArrow } from '../dashboard-keyboard.mjs';

const widget = { i: 'weather', x: 2, y: 3, w: 2, h: 2, minW: 1, minH: 1 };

test('moves widgets one cell and keeps them inside the grid', () => {
  assert.deepEqual(updateWidgetWithArrow(widget, 'ArrowRight', false, 6), { ...widget, x: 3 });
  assert.deepEqual(updateWidgetWithArrow(widget, 'ArrowDown', false, 6), { ...widget, y: 4 });
  assert.deepEqual(updateWidgetWithArrow({ ...widget, x: 0, y: 0 }, 'ArrowLeft', false, 6), { ...widget, x: 0, y: 0 });
  assert.deepEqual(updateWidgetWithArrow({ ...widget, x: 4 }, 'ArrowRight', false, 6), { ...widget, x: 4 });
});

test('resizes with Shift while respecting grid width and minimum dimensions', () => {
  assert.deepEqual(updateWidgetWithArrow(widget, 'ArrowRight', true, 6), { ...widget, w: 3 });
  assert.deepEqual(updateWidgetWithArrow({ ...widget, w: 4 }, 'ArrowRight', true, 6), { ...widget, w: 4 });
  assert.deepEqual(updateWidgetWithArrow({ ...widget, w: 1 }, 'ArrowLeft', true, 6), { ...widget, w: 1 });
  assert.deepEqual(updateWidgetWithArrow({ ...widget, h: 1 }, 'ArrowUp', true, 6), { ...widget, h: 1 });
});

test('ignores keys that do not adjust widget geometry', () => {
  assert.equal(updateWidgetWithArrow(widget, 'Enter', false, 6), widget);
});
