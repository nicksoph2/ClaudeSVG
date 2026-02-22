/**
 * Harmonograph/Pendulum pattern generator
 * Simulates multiple pendulums, each contributing to either X or Y axis.
 */

/**
 * Generate harmonograph points
 * @param {object} params
 * @returns {Array<{x: number, y: number, index: number, t: number}>}
 */
export function generateHarmonograph(params) {
  const {
    pendulums = [],
    start = 0,
    length = 40,
    steps = 5000
  } = params;

  const points = [];
  const dt = length / steps;

  for (let i = 0; i < steps; i++) {
    const t = start + i * dt;
    let x = 0, y = 0;

    for (const p of pendulums) {
      const value = p.amplitude * Math.sin(p.frequency * t + p.phase) * Math.exp(-p.decay * t);
      if (p.axis === 'x') {
        x += value;
      } else {
        y += value;
      }
    }

    points.push({
      x, y,
      index: i,
      t: i / steps,
      properties: { size: 1 }
    });
  }

  return points;
}
