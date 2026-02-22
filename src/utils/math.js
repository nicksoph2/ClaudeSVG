/**
 * Mathematical utilities for pattern generation
 */

/** Linear interpolation */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Clamp value between min and max */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/** Convert degrees to radians */
export function degToRad(deg) {
  return deg * Math.PI / 180;
}

/** Convert radians to degrees */
export function radToDeg(rad) {
  return rad * 180 / Math.PI;
}

/**
 * Interpolate a value from a stops array at a given percentage (0-100).
 * Stops: [{ position: number, value: number|string }]
 */
export function interpolateStops(stops, percent) {
  if (!stops || stops.length === 0) return null;
  if (stops.length === 1) return stops[0].value;

  const sorted = [...stops].sort((a, b) => a.position - b.position);
  if (percent <= sorted[0].position) return sorted[0].value;
  if (percent >= sorted[sorted.length - 1].position) return sorted[sorted.length - 1].value;

  for (let i = 0; i < sorted.length - 1; i++) {
    if (percent >= sorted[i].position && percent <= sorted[i + 1].position) {
      const t = (percent - sorted[i].position) / (sorted[i + 1].position - sorted[i].position);
      return lerpValue(sorted[i].value, sorted[i + 1].value, t);
    }
  }
  return sorted[sorted.length - 1].value;
}

/** Interpolate between two values (numbers or hex colors) */
function lerpValue(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') {
    return lerp(a, b, t);
  }
  if (typeof a === 'string' && a.startsWith('#')) {
    return lerpColor(a, b, t);
  }
  return t < 0.5 ? a : b;
}

/** Interpolate between two hex colors */
export function lerpColor(c1, c2, t) {
  const r1 = parseInt(c1.slice(1, 3), 16);
  const g1 = parseInt(c1.slice(3, 5), 16);
  const b1 = parseInt(c1.slice(5, 7), 16);
  const r2 = parseInt(c2.slice(1, 3), 16);
  const g2 = parseInt(c2.slice(3, 5), 16);
  const b2 = parseInt(c2.slice(5, 7), 16);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

/**
 * Compute Catmull-Rom spline SVG path through points.
 * Adds virtual extension points before first and after last for correct tangents.
 */
export function catmullRomPath(points, tension = 0.5) {
  if (points.length < 2) return '';

  // Create virtual extension points
  const ext = extendPoints(points);
  const allPts = ext;

  let d = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {
    const p0 = allPts[i - 1]; // includes virtual start
    const p1 = allPts[i];
    const p2 = allPts[i + 1];
    const p3 = allPts[i + 2];

    const cp1x = p1.x + (p2.x - p0.x) / (6 * tension);
    const cp1y = p1.y + (p2.y - p0.y) / (6 * tension);
    const cp2x = p2.x - (p3.x - p1.x) / (6 * tension);
    const cp2y = p2.y - (p3.y - p1.y) / (6 * tension);

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return d;
}

/**
 * Return individual Catmull-Rom cubic bezier segments for per-segment styling.
 * Each segment is { d: "M ... C ...", index: i }
 */
export function catmullRomSegments(points, tension = 0.5) {
  if (points.length < 2) return [];

  const allPts = extendPoints(points);
  const segments = [];

  for (let i = 1; i < points.length; i++) {
    const p0 = allPts[i - 1];
    const p1 = allPts[i];
    const p2 = allPts[i + 1];
    const p3 = allPts[i + 2];

    const cp1x = p1.x + (p2.x - p0.x) / (6 * tension);
    const cp1y = p1.y + (p2.y - p0.y) / (6 * tension);
    const cp2x = p2.x - (p3.x - p1.x) / (6 * tension);
    const cp2y = p2.y - (p3.y - p1.y) / (6 * tension);

    segments.push({
      d: `M ${p1.x} ${p1.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`,
      index: i - 1
    });
  }

  return segments;
}

/** Add virtual extension points for Catmull-Rom */
function extendPoints(points) {
  if (points.length < 2) return points;
  const first = points[0];
  const second = points[1];
  const secondLast = points[points.length - 2];
  const last = points[points.length - 1];

  const virtualStart = {
    x: 2 * first.x - second.x,
    y: 2 * first.y - second.y
  };
  const virtualEnd = {
    x: 2 * last.x - secondLast.x,
    y: 2 * last.y - secondLast.y
  };

  return [virtualStart, ...points, virtualEnd];
}

/** Straight line path through points */
export function straightPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i].x} ${points[i].y}`;
  }
  return d;
}

/**
 * Apply a mathematical function to get r from t
 */
export function applyFunction(type, t, params = {}) {
  const { exponent = 1, offset = 0, scale = 1 } = params;
  switch (type) {
    case 'fermat':
      return Math.sqrt(Math.abs(t)) * scale;
    case 'power':
      return Math.pow(Math.abs(t), exponent) * scale;
    case 'exponential':
      return Math.exp(t * scale) - 1;
    case 'logarithmic':
      return Math.log(Math.abs(t) + offset + 1) * scale;
    case 'sigmoid':
      return (1 / (1 + Math.exp(-(t - offset) * scale))) * scale * 10;
    case 'inverse':
      return scale / (Math.abs(t) + 0.1 + offset);
    case 'none':
      return 1;
    default:
      return t * scale;
  }
}
