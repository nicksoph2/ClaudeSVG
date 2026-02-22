/**
 * Grid pattern generator
 * Regular and triangular grids with geometric elements
 */

/**
 * Generate grid pattern points
 * @param {object} params
 * @returns {Array<{x: number, y: number, index: number, t: number}>}
 */
export function generateGrid(params) {
  const {
    gridType = 'square',
    rows = 10,
    columns = 10,
    cellSize = 50
  } = params;

  switch (gridType) {
    case 'triangular': return triangularGrid(rows, columns, cellSize);
    case 'hexagonal': return hexagonalGrid(rows, columns, cellSize);
    case 'square':
    default:
      return squareGrid(rows, columns, cellSize);
  }
}

function squareGrid(rows, columns, cellSize) {
  const points = [];
  let idx = 0;
  const total = rows * columns;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      points.push({
        x: c * cellSize,
        y: r * cellSize,
        index: idx,
        t: idx / total,
        properties: { size: 1, cellSize, gridType: 'square' }
      });
      idx++;
    }
  }
  return points;
}

function triangularGrid(rows, columns, cellSize) {
  const points = [];
  let idx = 0;
  const total = rows * columns;
  const h = cellSize * Math.sqrt(3) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const x = c * cellSize + (r % 2 === 1 ? cellSize / 2 : 0);
      const y = r * h;
      points.push({
        x, y,
        index: idx,
        t: idx / total,
        properties: { size: 1, cellSize, gridType: 'triangular', row: r, col: c }
      });
      idx++;
    }
  }
  return points;
}

function hexagonalGrid(rows, columns, cellSize) {
  const points = [];
  let idx = 0;
  const total = rows * columns;
  const dx = cellSize * 1.5;
  const dy = cellSize * Math.sqrt(3);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const x = c * dx;
      const y = r * dy + (c % 2 === 1 ? dy / 2 : 0);
      points.push({
        x, y,
        index: idx,
        t: idx / total,
        properties: { size: 1, cellSize, gridType: 'hexagonal' }
      });
      idx++;
    }
  }
  return points;
}
