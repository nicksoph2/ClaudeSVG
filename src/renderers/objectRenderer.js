/**
 * Object placement renderer
 * Places shapes/symbols at calculated points.
 * For grid patterns, shapes tessellate the area using the scaled cellSize.
 */
import { createSVGElement } from '../utils/svg.js';
import { interpolateStops } from '../utils/math.js';

/**
 * Render objects at points
 * @param {Array} points - Normalized points
 * @param {object} objectStyle - Object rendering settings
 * @param {object} coloringConfig - Coloring mode and stops
 * @returns {SVGElement}
 */
export function renderObjects(points, objectStyle, coloringConfig = {}) {
  const g = createSVGElement('g', { class: 'object-layer' });
  if (!points || points.length === 0) return g;

  const {
    type = 'circle',
    size = 6,
    fill = '#333333',
    stroke = '#000000',
    strokeWidth = 1,
    rotation = 0,
    customSVG = ''
  } = objectStyle;

  const { coloringMode, loopStops } = coloringConfig;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const percent = (i / Math.max(1, points.length - 1)) * 100;

    // Determine fill color
    let objFill = fill;
    let objOpacity = 1;
    let objStrokeWidth = strokeWidth;

    if (coloringMode === 'loop-stops' && loopStops) {
      if (loopStops.color?.length > 0) {
        objFill = interpolateStops(loopStops.color, percent);
      }
      if (loopStops.opacity?.length > 0) {
        objOpacity = interpolateStops(loopStops.opacity, percent);
      }
      if (loopStops.width?.length > 0) {
        objStrokeWidth = interpolateStops(loopStops.width, percent);
      }
    }

    // Bitmap color override
    if (p.properties?.bitmapColor) {
      const bc = p.properties.bitmapColor;
      objFill = `rgba(${bc.r},${bc.g},${bc.b},${bc.a})`;
    }

    // Determine object size:
    // If point has a cellSize (from grid generator), use it for tessellation.
    // Otherwise use the UI size slider value, scaled by the point's size property.
    const cellSize = p.properties?.cellSize;
    const gridType = p.properties?.gridType;
    const objSize = cellSize ? cellSize : size * (p.properties?.size || 1);

    const rot = rotation;
    let shape;

    // For grid points with cellSize, render tessellating shapes
    if (cellSize && gridType) {
      shape = createTessellatingShape(p, gridType, cellSize, type, objFill, stroke, objStrokeWidth, objOpacity, rot);
    } else {
      shape = createStandardShape(p, type, objSize, objFill, stroke, objStrokeWidth, objOpacity, rot, customSVG);
    }

    if (shape) g.appendChild(shape);
  }

  return g;
}

/**
 * Create a shape that tessellates based on grid type
 */
function createTessellatingShape(p, gridType, cellSize, shapeType, fill, stroke, strokeWidth, opacity, rotation) {
  switch (gridType) {
    case 'square':
      return createSVGElement('rect', {
        x: p.x - cellSize / 2,
        y: p.y - cellSize / 2,
        width: cellSize,
        height: cellSize,
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rotation ? `rotate(${rotation} ${p.x} ${p.y})` : undefined
      });

    case 'hexagonal': {
      // Regular hexagon sized to tessellate: flat-top, radius = cellSize / sqrt(3)
      const hexR = cellSize / Math.sqrt(3);
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6; // flat-top orientation
        pts.push(`${p.x + hexR * Math.cos(angle)},${p.y + hexR * Math.sin(angle)}`);
      }
      return createSVGElement('polygon', {
        points: pts.join(' '),
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rotation ? `rotate(${rotation} ${p.x} ${p.y})` : undefined
      });
    }

    case 'triangular': {
      // Alternating up/down triangles for tessellation
      const h = cellSize * Math.sqrt(3) / 2;
      const isUp = (p.properties.row + p.properties.col) % 2 === 0;
      let pts;
      if (isUp) {
        pts = [
          `${p.x},${p.y - h * 2 / 3}`,
          `${p.x - cellSize / 2},${p.y + h / 3}`,
          `${p.x + cellSize / 2},${p.y + h / 3}`
        ];
      } else {
        pts = [
          `${p.x},${p.y + h * 2 / 3}`,
          `${p.x - cellSize / 2},${p.y - h / 3}`,
          `${p.x + cellSize / 2},${p.y - h / 3}`
        ];
      }
      return createSVGElement('polygon', {
        points: pts.join(' '),
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rotation ? `rotate(${rotation} ${p.x} ${p.y})` : undefined
      });
    }

    default:
      return createStandardShape(p, 'circle', cellSize, fill, stroke, strokeWidth, opacity, rotation, '');
  }
}

/**
 * Create a standard (non-tessellating) shape at a point
 */
function createStandardShape(p, type, objSize, fill, stroke, strokeWidth, opacity, rot, customSVG) {
  switch (type) {
    case 'circle':
      return createSVGElement('circle', {
        cx: p.x, cy: p.y, r: objSize / 2,
        fill, stroke, 'stroke-width': strokeWidth,
        opacity
      });

    case 'square':
      return createSVGElement('rect', {
        x: p.x - objSize / 2, y: p.y - objSize / 2,
        width: objSize, height: objSize,
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rot ? `rotate(${rot} ${p.x} ${p.y})` : undefined
      });

    case 'triangle': {
      const h = objSize * Math.sqrt(3) / 2;
      const pts = [
        `${p.x},${p.y - h * 2 / 3}`,
        `${p.x - objSize / 2},${p.y + h / 3}`,
        `${p.x + objSize / 2},${p.y + h / 3}`
      ].join(' ');
      return createSVGElement('polygon', {
        points: pts,
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rot ? `rotate(${rot} ${p.x} ${p.y})` : undefined
      });
    }

    case 'hexagon': {
      const hexR = objSize / 2;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        pts.push(`${p.x + hexR * Math.cos(angle)},${p.y + hexR * Math.sin(angle)}`);
      }
      return createSVGElement('polygon', {
        points: pts.join(' '),
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rot ? `rotate(${rot} ${p.x} ${p.y})` : undefined
      });
    }

    case 'star': {
      const outerR = objSize / 2;
      const innerR = outerR * 0.4;
      const starPoints = [];
      for (let s = 0; s < 10; s++) {
        const angle = (s * Math.PI) / 5 - Math.PI / 2;
        const r = s % 2 === 0 ? outerR : innerR;
        starPoints.push(`${p.x + r * Math.cos(angle)},${p.y + r * Math.sin(angle)}`);
      }
      return createSVGElement('polygon', {
        points: starPoints.join(' '),
        fill, stroke, 'stroke-width': strokeWidth,
        opacity,
        transform: rot ? `rotate(${rot} ${p.x} ${p.y})` : undefined
      });
    }

    case 'text': {
      const el = createSVGElement('text', {
        x: p.x, y: p.y,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-size': objSize,
        fill,
        opacity,
        transform: rot ? `rotate(${rot} ${p.x} ${p.y})` : undefined
      });
      el.textContent = customSVG || '*';
      return el;
    }

    case 'custom':
      if (customSVG) {
        const el = createSVGElement('g', {
          transform: `translate(${p.x},${p.y}) scale(${objSize / 20}) rotate(${rot})`,
          opacity
        });
        el.innerHTML = customSVG;
        return el;
      }
      return null;

    default:
      return createSVGElement('circle', {
        cx: p.x, cy: p.y, r: objSize / 2,
        fill, stroke, 'stroke-width': strokeWidth,
        opacity
      });
  }
}
