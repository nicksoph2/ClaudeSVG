/**
 * Coordinate normalization and bounds calculation.
 * All patterns are normalized to 0-1000 SVG unit space.
 */

/**
 * Calculate bounding box of a point array
 * @param {Array<{x: number, y: number}>} points
 * @returns {{ minX: number, maxX: number, minY: number, maxY: number, width: number, height: number }}
 */
export function calculateBounds(points) {
  if (!points || points.length === 0) {
    return { minX: 0, maxX: 1000, minY: 0, maxY: 1000, width: 1000, height: 1000 };
  }

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  return {
    minX, maxX, minY, maxY,
    width: maxX - minX || 1,
    height: maxY - minY || 1
  };
}

/**
 * Scale and translate points to fit within the 0-1000 coordinate space.
 * @param {Array<{x: number, y: number}>} points - Raw points from generator
 * @param {object} scalingConfig - Scaling configuration
 * @returns {Array<{x: number, y: number}>} Normalized points
 */
export function normalizePoints(points, scalingConfig = {}) {
  if (!points || points.length === 0) return [];

  const {
    mode = 'auto-fit',
    factor = 1.0,
    padding = 50,
    maintainAspectRatio = true,
    outputBounds = { min: 0, max: 1000 }
  } = scalingConfig;

  const bounds = calculateBounds(points);
  const outputSize = outputBounds.max - outputBounds.min;
  const availableSize = outputSize - 2 * padding;

  let scaleX, scaleY;

  if (mode === 'auto-fit') {
    if (maintainAspectRatio) {
      const scale = availableSize / Math.max(bounds.width, bounds.height);
      scaleX = scale;
      scaleY = scale;
    } else {
      scaleX = availableSize / bounds.width;
      scaleY = availableSize / bounds.height;
    }
  } else {
    scaleX = factor;
    scaleY = factor;
  }

  // Center offset
  const scaledWidth = bounds.width * scaleX;
  const scaledHeight = bounds.height * scaleY;
  const offsetX = (outputSize - scaledWidth) / 2 + outputBounds.min;
  const offsetY = (outputSize - scaledHeight) / 2 + outputBounds.min;

  // Use uniform scale for property scaling (use the smaller to be safe)
  const uniformScale = Math.min(scaleX, scaleY);

  return points.map(p => ({
    ...p,
    x: (p.x - bounds.minX) * scaleX + offsetX,
    y: (p.y - bounds.minY) * scaleY + offsetY,
    properties: {
      ...p.properties,
      // Scale cellSize so tessellation works after normalization
      cellSize: p.properties?.cellSize ? p.properties.cellSize * uniformScale : undefined
    }
  }));
}
