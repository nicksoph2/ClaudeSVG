/**
 * Hybrid renderer - combines line and object rendering
 */
import { renderLines, renderTextPath } from './lineRenderer.js';
import { renderObjects } from './objectRenderer.js';
import { createSVGElement } from '../utils/svg.js';

/**
 * Render pattern using the configured rendering mode
 * @param {Array} points - Normalized points
 * @param {object} renderingMode - Full rendering mode config
 * @param {object} coloringConfig - Coloring settings
 * @returns {SVGElement}
 */
export function renderPattern(points, renderingMode, coloringConfig) {
  const g = createSVGElement('g', { class: 'pattern-group' });
  if (!points || points.length === 0) return g;

  const { lines, objects, hybrid, textPath } = renderingMode;

  const linesEnabled = lines?.enabled;
  const objectsEnabled = objects?.enabled;
  const textPathEnabled = textPath?.enabled;
  const layerOrder = hybrid?.layerOrder || 'objects-above';

  if (linesEnabled && objectsEnabled) {
    // Hybrid mode
    const lineGroup = renderLines(points, lines, coloringConfig);
    const objectGroup = renderObjects(points, objects, coloringConfig);

    if (layerOrder === 'objects-below') {
      g.appendChild(objectGroup);
      g.appendChild(lineGroup);
    } else {
      g.appendChild(lineGroup);
      g.appendChild(objectGroup);
    }
  } else if (linesEnabled) {
    g.appendChild(renderLines(points, lines, coloringConfig));
  } else if (objectsEnabled) {
    g.appendChild(renderObjects(points, objects, coloringConfig));
  }

  // Text path overlay
  if (textPathEnabled && textPath.text) {
    g.appendChild(renderTextPath(points, lines || {}, textPath));
  }

  return g;
}
