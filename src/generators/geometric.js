/**
 * Circle/Geometric pattern generator
 * Sacred geometry and circle-based patterns
 */
import { degToRad } from '../utils/math.js';

/**
 * Generate geometric pattern points
 * @param {object} params
 * @returns {Array<{x: number, y: number, index: number, t: number}>}
 */
export function generateGeometric(params) {
  const {
    layoutType = 'concentric',
    radius = 50,
    cols = 5,
    rows = 5,
    layers = 3,
    rings = 5,
    orientation = 0
  } = params;

  switch (layoutType) {
    case 'vesicaPiscis': return vesicaPiscisGrid(radius, cols, rows, orientation);
    case 'squareGrid': return squareGrid(radius, cols, rows, orientation);
    case 'hexGrid': return hexGrid(radius, cols, rows, orientation);
    case 'triangleGrid': return triangleGrid(radius, cols, rows, orientation);
    case 'concentric': return concentricRings(radius, rings, layers, orientation);
    default: return concentricRings(radius, rings, layers, orientation);
  }
}

function concentricRings(radius, rings, pointsPerRing, orientation) {
  const points = [];
  let idx = 0;
  const total = rings * Math.max(pointsPerRing * 6, 6);

  for (let r = 1; r <= rings; r++) {
    const ringRadius = r * radius;
    const numPoints = Math.max(6, r * pointsPerRing * 6);
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * 2 * Math.PI + degToRad(orientation);
      points.push({
        x: ringRadius * Math.cos(angle),
        y: ringRadius * Math.sin(angle),
        index: idx,
        t: idx / total,
        properties: { size: 1, ring: r }
      });
      idx++;
    }
  }
  return points;
}

function squareGrid(radius, cols, rows, orientation) {
  const points = [];
  let idx = 0;
  const total = cols * rows;
  const angleRad = degToRad(orientation);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rawX = (c - (cols - 1) / 2) * radius * 2;
      const rawY = (r - (rows - 1) / 2) * radius * 2;
      const x = rawX * Math.cos(angleRad) - rawY * Math.sin(angleRad);
      const y = rawX * Math.sin(angleRad) + rawY * Math.cos(angleRad);
      points.push({ x, y, index: idx, t: idx / total, properties: { size: 1 } });
      idx++;
    }
  }
  return points;
}

function hexGrid(radius, cols, rows, orientation) {
  const points = [];
  let idx = 0;
  const total = cols * rows;
  const angleRad = degToRad(orientation);
  const dx = radius * 2;
  const dy = radius * Math.sqrt(3);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rawX = (c - (cols - 1) / 2) * dx + (r % 2 === 1 ? radius : 0);
      const rawY = (r - (rows - 1) / 2) * dy;
      const x = rawX * Math.cos(angleRad) - rawY * Math.sin(angleRad);
      const y = rawX * Math.sin(angleRad) + rawY * Math.cos(angleRad);
      points.push({ x, y, index: idx, t: idx / total, properties: { size: 1 } });
      idx++;
    }
  }
  return points;
}

function triangleGrid(radius, cols, rows, orientation) {
  const points = [];
  let idx = 0;
  const total = cols * rows;
  const angleRad = degToRad(orientation);
  const dx = radius;
  const dy = radius * Math.sqrt(3) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rawX = (c - (cols - 1) / 2) * dx + (r % 2 === 1 ? dx / 2 : 0);
      const rawY = (r - (rows - 1) / 2) * dy;
      const x = rawX * Math.cos(angleRad) - rawY * Math.sin(angleRad);
      const y = rawX * Math.sin(angleRad) + rawY * Math.cos(angleRad);
      points.push({ x, y, index: idx, t: idx / total, properties: { size: 1 } });
      idx++;
    }
  }
  return points;
}

function vesicaPiscisGrid(radius, cols, rows, orientation) {
  const points = [];
  let idx = 0;
  const total = cols * rows;
  const angleRad = degToRad(orientation);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rawX = (c - (cols - 1) / 2) * radius * 1.5;
      const rawY = (r - (rows - 1) / 2) * radius * Math.sqrt(3) * 0.5;
      const x = rawX * Math.cos(angleRad) - rawY * Math.sin(angleRad);
      const y = rawX * Math.sin(angleRad) + rawY * Math.cos(angleRad);
      points.push({ x, y, index: idx, t: idx / total, properties: { size: 1, radius } });
      idx++;
    }
  }
  return points;
}
