/**
 * Color sampling from bitmap pixels
 */

/**
 * Sample color at a specific SVG coordinate from bitmap data
 * @param {object} bitmapData - Loaded bitmap data
 * @param {number} svgX - X coordinate in SVG space (0-1000)
 * @param {number} svgY - Y coordinate in SVG space (0-1000)
 * @param {object} transform - Bitmap transform {x, y, scaleX, scaleY, rotation}
 * @param {object} options - Sampling options
 * @returns {{r: number, g: number, b: number, a: number}|null}
 */
export function sampleColorAt(bitmapData, svgX, svgY, transform, options = {}) {
  if (!bitmapData || !bitmapData.imageData) return null;

  const { method = 'point' } = options;

  // Convert SVG coords to bitmap pixel coords
  const bmpCoords = svgToBitmapCoords(svgX, svgY, bitmapData, transform);
  if (!bmpCoords) return null;

  const { px, py } = bmpCoords;

  switch (method) {
    case 'area':
      return areaAverage(bitmapData, px, py, 3);
    case 'weighted':
      return weightedSample(bitmapData, px, py, 5);
    case 'point':
    default:
      return pointSample(bitmapData, px, py);
  }
}

/**
 * Convert SVG coordinates to bitmap pixel coordinates
 */
function svgToBitmapCoords(svgX, svgY, bitmapData, transform) {
  const { x = 0, y = 0, scaleX = 1, scaleY = 1, rotation = 0 } = transform;

  // Undo bitmap transform to get pixel coords
  let localX = svgX - x;
  let localY = svgY - y;

  // Undo rotation
  if (rotation !== 0) {
    const rad = -rotation * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const rx = localX * cos - localY * sin;
    const ry = localX * sin + localY * cos;
    localX = rx;
    localY = ry;
  }

  // Undo scale: map from SVG space (0-1000) to bitmap pixels
  const px = Math.round((localX / (1000 * scaleX)) * bitmapData.width);
  const py = Math.round((localY / (1000 * scaleY)) * bitmapData.height);

  if (px < 0 || px >= bitmapData.width || py < 0 || py >= bitmapData.height) {
    return null;
  }

  return { px, py };
}

function pointSample(bitmapData, px, py) {
  const { imageData } = bitmapData;
  const idx = (py * imageData.width + px) * 4;
  return {
    r: imageData.data[idx],
    g: imageData.data[idx + 1],
    b: imageData.data[idx + 2],
    a: imageData.data[idx + 3] / 255
  };
}

function areaAverage(bitmapData, px, py, radius) {
  const { imageData } = bitmapData;
  let r = 0, g = 0, b = 0, a = 0, count = 0;

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = px + dx;
      const y = py + dy;
      if (x >= 0 && x < imageData.width && y >= 0 && y < imageData.height) {
        const idx = (y * imageData.width + x) * 4;
        r += imageData.data[idx];
        g += imageData.data[idx + 1];
        b += imageData.data[idx + 2];
        a += imageData.data[idx + 3];
        count++;
      }
    }
  }

  if (count === 0) return null;
  return {
    r: Math.round(r / count),
    g: Math.round(g / count),
    b: Math.round(b / count),
    a: (a / count) / 255
  };
}

function weightedSample(bitmapData, px, py, radius) {
  const { imageData } = bitmapData;
  let r = 0, g = 0, b = 0, a = 0, totalWeight = 0;
  const sigma = radius / 2;

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = px + dx;
      const y = py + dy;
      if (x >= 0 && x < imageData.width && y >= 0 && y < imageData.height) {
        const dist2 = dx * dx + dy * dy;
        const weight = Math.exp(-dist2 / (2 * sigma * sigma));
        const idx = (y * imageData.width + x) * 4;
        r += imageData.data[idx] * weight;
        g += imageData.data[idx + 1] * weight;
        b += imageData.data[idx + 2] * weight;
        a += imageData.data[idx + 3] * weight;
        totalWeight += weight;
      }
    }
  }

  if (totalWeight === 0) return null;
  return {
    r: Math.round(r / totalWeight),
    g: Math.round(g / totalWeight),
    b: Math.round(b / totalWeight),
    a: (a / totalWeight) / 255
  };
}

/**
 * Apply bitmap colors to all points
 */
export function applyBitmapColors(points, bitmapData, transform, options = {}) {
  if (!bitmapData) return points;

  return points.map(p => {
    const color = sampleColorAt(bitmapData, p.x, p.y, transform, options);
    return {
      ...p,
      properties: {
        ...p.properties,
        bitmapColor: color
      }
    };
  });
}
