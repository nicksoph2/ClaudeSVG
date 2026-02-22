/**
 * Spiral pattern generator
 * Pure function: params → points[]
 */
import { applyFunction } from '../utils/math.js';

/**
 * Generate spiral points
 * @param {object} params - Spiral parameters
 * @returns {Array<{x: number, y: number, index: number, t: number}>}
 */
export function generateSpiral(params) {
  const {
    functionType = 'fermat',
    exponent = 0.5,
    offset = 0,
    scale = 1.0,
    angleOffset = 0,
    turns = 10,
    pointsPerTurn = 30,
    sizeFunction = { type: 'none' }
  } = params;

  const totalPoints = Math.round(turns * pointsPerTurn);
  const points = [];

  for (let i = 0; i < totalPoints; i++) {
    const t = (i / pointsPerTurn) * 2 * Math.PI;
    const angle = t + angleOffset;

    const r = applyFunction(functionType, i / pointsPerTurn, { exponent, offset, scale });

    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);

    // Calculate size variation
    const sizeValue = sizeFunction.type !== 'none'
      ? applyFunction(sizeFunction.type, i / totalPoints, sizeFunction)
      : 1;

    points.push({
      x, y,
      index: i,
      t: i / totalPoints,
      properties: { size: sizeValue }
    });
  }

  return points;
}
