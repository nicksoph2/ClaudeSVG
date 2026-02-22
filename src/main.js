/**
 * SVG Pattern Generator - Main Entry Point
 */
import { StateManager, getDefaultState } from './utils/StateManager.js';
import { ViewportManager } from './utils/viewport.js';
import { normalizePoints } from './utils/scaling.js';
import { clearElement } from './utils/svg.js';

import { generateSpiral } from './generators/spirals.js';
import { generateHarmonograph } from './generators/harmonograph.js';
import { generateGeometric } from './generators/geometric.js';
import { generateGrid } from './generators/grids.js';

import { renderPattern } from './renderers/hybridRenderer.js';
import { applyBitmapColors } from './bitmap/colorSampler.js';

import { renderPatternSelector } from './components/PatternSelector.js';
import { renderRenderingControls } from './components/RenderingControls.js';
import { renderSpiralControls } from './components/SpiralControls.js';
import { renderHarmonographControls } from './components/HarmonographControls.js';
import { renderGeometricControls } from './components/GeometricControls.js';
import { renderGridControls } from './components/GridControls.js';
import { renderColoringControls } from './components/ColoringControls.js';
import { renderCanvasControls, renderScalingControls, renderExportControls } from './components/ExportControls.js';

// Initialize state
const stateManager = new StateManager(getDefaultState());

// DOM elements
const svgContainer = document.getElementById('svg-container');
const mainSvg = document.getElementById('main-svg');
const patternLayer = document.getElementById('pattern-layer');
const bitmapLayer = document.getElementById('bitmap-layer');
const svgBg = document.getElementById('svg-bg');
const zoomLevelDisplay = document.getElementById('zoom-level');

// Viewport
const viewport = new ViewportManager(svgContainer, mainSvg, (vpState) => {
  zoomLevelDisplay.textContent = Math.round(vpState.zoom * 100) + '%';
});

// Viewport toolbar buttons
document.getElementById('fit-btn').addEventListener('click', () => viewport.fitToScreen());
document.getElementById('zoom-in-btn').addEventListener('click', () => viewport.zoomIn());
document.getElementById('zoom-out-btn').addEventListener('click', () => viewport.zoomOut());
document.getElementById('reset-view-btn').addEventListener('click', () => viewport.resetView());

// Panel collapse
const controlsPanel = document.getElementById('controls-panel');
const collapseBtn = document.getElementById('collapse-btn');
const showBtn = document.getElementById('show-controls-btn');

collapseBtn.addEventListener('click', () => {
  controlsPanel.classList.add('collapsed');
  showBtn.style.display = 'block';
  localStorage.setItem('panelCollapsed', 'true');
});

showBtn.addEventListener('click', () => {
  controlsPanel.classList.remove('collapsed');
  showBtn.style.display = 'none';
  localStorage.setItem('panelCollapsed', 'false');
});

// Restore collapse state
if (localStorage.getItem('panelCollapsed') === 'true') {
  controlsPanel.classList.add('collapsed');
  showBtn.style.display = 'block';
}

// Section collapse
document.querySelectorAll('.section-header').forEach(header => {
  const section = header.dataset.section;
  const content = header.nextElementSibling;

  // Restore state
  if (localStorage.getItem(`section-${section}`) === 'collapsed') {
    header.classList.add('collapsed');
    content.classList.add('hidden');
  }

  header.addEventListener('click', () => {
    const isCollapsed = header.classList.toggle('collapsed');
    content.classList.toggle('hidden');
    localStorage.setItem(`section-${section}`, isCollapsed ? 'collapsed' : 'expanded');
  });
});

/**
 * Generate points from the current pattern type
 */
function generatePoints(state) {
  const type = state.patternType;
  const params = state.patternParams[type];

  switch (type) {
    case 'spiral': return generateSpiral(params);
    case 'harmonograph': return generateHarmonograph(params);
    case 'geometric': return generateGeometric(params);
    case 'grid': return generateGrid(params);
    default: return [];
  }
}

/**
 * Main render function - called on every state change
 */
function render(state) {
  // Update background
  if (state.canvas.background === 'transparent') {
    svgBg.setAttribute('fill', 'none');
    svgContainer.classList.add('transparent-bg');
  } else {
    svgBg.setAttribute('fill', state.canvas.background);
    svgContainer.classList.remove('transparent-bg');
  }

  // Generate and normalize points
  let points = generatePoints(state);

  if (points.length > 20000) {
    console.warn(`High point count: ${points.length}. Performance may be affected.`);
  }

  points = normalizePoints(points, state.scaling);

  // Apply bitmap colors if enabled
  if (state.coloringMode === 'bitmap' && state.bitmap.enabled && state.bitmap._bitmapData) {
    points = applyBitmapColors(
      points,
      state.bitmap._bitmapData,
      state.bitmap.transform,
      { method: state.bitmap.colorMapping.method }
    );

    // Update bitmap background layer
    updateBitmapLayer(state);
  } else {
    clearElement(bitmapLayer);
  }

  // Render pattern
  clearElement(patternLayer);
  const coloringConfig = {
    coloringMode: state.coloringMode,
    loopStops: state.loopStops
  };
  const patternGroup = renderPattern(points, state.renderingMode, coloringConfig);
  patternLayer.appendChild(patternGroup);
}

/**
 * Update bitmap background layer in SVG
 */
function updateBitmapLayer(state) {
  clearElement(bitmapLayer);
  if (!state.bitmap.enabled || !state.bitmap.imageData) return;

  const t = state.bitmap.transform;
  const img = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', state.bitmap.imageData);
  img.setAttribute('x', '0');
  img.setAttribute('y', '0');
  img.setAttribute('width', '1000');
  img.setAttribute('height', '1000');
  img.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  img.setAttribute('opacity', '0.3');
  img.setAttribute('transform', `translate(${t.x},${t.y}) scale(${t.scaleX},${t.scaleY}) rotate(${t.rotation} 500 500)`);
  bitmapLayer.appendChild(img);
}

/**
 * Render all UI controls
 */
function renderControls(state) {
  const setState = (partial, immediate) => stateManager.setState(partial, immediate);

  renderPatternSelector(
    document.getElementById('pattern-content'),
    state, setState
  );

  renderRenderingControls(
    document.getElementById('rendering-content'),
    state, setState
  );

  // Pattern-specific controls
  const paramsContainer = document.getElementById('params-content');
  const setPatternParams = (partial) => {
    const type = state.patternType;
    setState({
      patternParams: {
        [type]: { ...state.patternParams[type], ...partial }
      }
    });
  };

  switch (state.patternType) {
    case 'spiral':
      renderSpiralControls(paramsContainer, state.patternParams.spiral, setPatternParams);
      break;
    case 'harmonograph':
      renderHarmonographControls(paramsContainer, state.patternParams.harmonograph, setPatternParams);
      break;
    case 'geometric':
      renderGeometricControls(paramsContainer, state.patternParams.geometric, setPatternParams);
      break;
    case 'grid':
      renderGridControls(paramsContainer, state.patternParams.grid, setPatternParams, setState);
      break;
  }

  renderColoringControls(
    document.getElementById('coloring-content'),
    state, setState
  );

  renderCanvasControls(
    document.getElementById('canvas-content'),
    state, setState
  );

  renderScalingControls(
    document.getElementById('scaling-content'),
    state, setState
  );

  renderExportControls(
    document.getElementById('export-content'),
    state, stateManager
  );
}

// Subscribe to state changes
stateManager.subscribe((state) => {
  render(state);
  renderControls(state);
});

// Initial render
const initialState = stateManager.getState();
render(initialState);
renderControls(initialState);

// Initial fit to screen
requestAnimationFrame(() => viewport.fitToScreen());
