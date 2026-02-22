/**
 * Line/path renderer
 * Renders points as connected paths (straight or Catmull-Rom splines).
 * Curve mode applies universally to all pattern types.
 */
import { createSVGElement } from '../utils/svg.js';
import { straightPath, catmullRomPath, catmullRomSegments, interpolateStops } from '../utils/math.js';

/**
 * Render points as a line path
 */
export function renderLines(points, lineStyle, coloringConfig = {}) {
  const g = createSVGElement('g', { class: 'line-layer' });

  if (!points || points.length < 2) return g;

  const {
    curveMode = 'catmull-rom',
    strokeWidth = 2,
    strokeColor = '#333333',
    strokeDashArray = '',
    lineCap = 'round',
    lineJoin = 'round'
  } = lineStyle;

  const { coloringMode, loopStops } = coloringConfig;

  // Check if we need per-segment coloring
  const hasColorStops = coloringMode === 'loop-stops' && loopStops?.color?.length > 1;
  const hasWidthStops = coloringMode === 'loop-stops' && loopStops?.width?.length > 1;
  const hasOpacityStops = coloringMode === 'loop-stops' && loopStops?.opacity?.length > 1;

  if (hasColorStops || hasWidthStops || hasOpacityStops) {
    // Per-segment rendering for gradient effects
    const totalSegs = points.length - 1;

    if (curveMode === 'catmull-rom') {
      // Curved per-segment: individual cubic bezier paths
      const segments = catmullRomSegments(points);
      for (const seg of segments) {
        const percent = (seg.index / totalSegs) * 100;
        const segColor = hasColorStops ? interpolateStops(loopStops.color, percent) : strokeColor;
        const segWidth = hasWidthStops ? interpolateStops(loopStops.width, percent) : strokeWidth;
        const segOpacity = hasOpacityStops ? interpolateStops(loopStops.opacity, percent) : 1;

        const path = createSVGElement('path', {
          d: seg.d,
          fill: 'none',
          stroke: segColor,
          'stroke-width': segWidth,
          'stroke-opacity': segOpacity,
          'stroke-linecap': lineCap,
          'stroke-linejoin': lineJoin
        });
        if (strokeDashArray) path.setAttribute('stroke-dasharray', strokeDashArray);
        g.appendChild(path);
      }
    } else {
      // Straight per-segment: individual line elements
      for (let i = 0; i < totalSegs; i++) {
        const percent = (i / totalSegs) * 100;
        const segColor = hasColorStops ? interpolateStops(loopStops.color, percent) : strokeColor;
        const segWidth = hasWidthStops ? interpolateStops(loopStops.width, percent) : strokeWidth;
        const segOpacity = hasOpacityStops ? interpolateStops(loopStops.opacity, percent) : 1;

        const segPath = createSVGElement('line', {
          x1: points[i].x,
          y1: points[i].y,
          x2: points[i + 1].x,
          y2: points[i + 1].y,
          stroke: segColor,
          'stroke-width': segWidth,
          'stroke-opacity': segOpacity,
          'stroke-linecap': lineCap,
          fill: 'none'
        });
        if (strokeDashArray) segPath.setAttribute('stroke-dasharray', strokeDashArray);
        g.appendChild(segPath);
      }
    }
  } else {
    // Single path for uniform styling
    const d = curveMode === 'catmull-rom'
      ? catmullRomPath(points)
      : straightPath(points);

    const path = createSVGElement('path', {
      d,
      fill: 'none',
      stroke: strokeColor,
      'stroke-width': strokeWidth,
      'stroke-linecap': lineCap,
      'stroke-linejoin': lineJoin
    });
    if (strokeDashArray) path.setAttribute('stroke-dasharray', strokeDashArray);
    g.appendChild(path);
  }

  return g;
}

/**
 * Render text along a path
 */
export function renderTextPath(points, lineStyle, textConfig) {
  const g = createSVGElement('g', { class: 'text-path-layer' });
  if (!points || points.length < 2 || !textConfig.text) return g;

  const { curveMode = 'catmull-rom' } = lineStyle;

  const d = curveMode === 'catmull-rom'
    ? catmullRomPath(points)
    : straightPath(points);

  const pathId = 'text-path-' + Date.now();
  const defs = createSVGElement('defs');
  const pathEl = createSVGElement('path', { id: pathId, d, fill: 'none' });
  defs.appendChild(pathEl);
  g.appendChild(defs);

  const text = createSVGElement('text', {
    'font-family': textConfig.fontFamily || 'sans-serif',
    'font-size': textConfig.fontSize || 14,
    fill: lineStyle.strokeColor || '#333'
  });
  const textPathEl = createSVGElement('textPath', {});
  textPathEl.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#' + pathId);
  textPathEl.textContent = textConfig.text;
  text.appendChild(textPathEl);
  g.appendChild(text);

  return g;
}
