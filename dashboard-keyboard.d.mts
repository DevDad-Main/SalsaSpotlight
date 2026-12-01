export interface KeyboardWidgetLayout {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
}

export function updateWidgetWithArrow(
  item: KeyboardWidgetLayout,
  key: string,
  resize: boolean,
  columns: number
): KeyboardWidgetLayout;
