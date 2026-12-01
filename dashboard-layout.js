const BREAKPOINTS = ['lg', 'md', 'sm', 'xs', 'xxs'];
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

function validateDashboardLayout(value) {
  if (!isObject(value) || Object.keys(value).some((key) => !BREAKPOINTS.includes(key))) {
    throw new TypeError('Dashboard layout must contain supported breakpoint layouts');
  }
  if (BREAKPOINTS.some((breakpoint) => !Object.prototype.hasOwnProperty.call(value, breakpoint))) {
    throw new TypeError('Dashboard layout is missing a responsive breakpoint');
  }

  const result = {};
  for (const breakpoint of BREAKPOINTS) {
    const layout = value[breakpoint];
    if (!Array.isArray(layout) || layout.length > 80) {
      throw new TypeError(`Invalid dashboard layout for ${breakpoint}`);
    }

    const seen = new Set();
    result[breakpoint] = layout.map((item) => {
      if (!isObject(item) || typeof item.i !== 'string' || !item.i || item.i.length > 128 || seen.has(item.i)) {
        throw new TypeError(`Invalid or duplicate dashboard widget in ${breakpoint}`);
      }
      seen.add(item.i);

      for (const key of ['x', 'y', 'w', 'h']) {
        if (!Number.isInteger(item[key]) || item[key] < 0 || item[key] > 1000) {
          throw new TypeError(`Invalid ${key} in dashboard layout`);
        }
      }
      if (item.w < 1 || item.w > 12 || item.h < 1 || item.h > 12 || item.x + item.w > 12) {
        throw new TypeError(`Dashboard widget dimensions exceed the ${breakpoint} grid`);
      }

      const clean = { i: item.i, x: item.x, y: item.y, w: item.w, h: item.h };
      for (const key of ['minW', 'minH', 'maxW', 'maxH']) {
        if (item[key] !== undefined) {
          if (!Number.isInteger(item[key]) || item[key] < 1 || item[key] > 12) {
            throw new TypeError(`Invalid ${key} in dashboard layout`);
          }
          clean[key] = item[key];
        }
      }
      for (const key of ['static', 'moved']) {
        if (item[key] !== undefined) {
          if (typeof item[key] !== 'boolean') throw new TypeError(`Invalid ${key} in dashboard layout`);
          clean[key] = item[key];
        }
      }
      return clean;
    });
  }

  return result;
}

module.exports = { validateDashboardLayout };
