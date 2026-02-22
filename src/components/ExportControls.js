/**
 * Export, save/load, and canvas controls
 */
import { exportSVG, exportPNG, downloadText } from '../utils/export.js';

export function renderCanvasControls(container, state, setState) {
  container.innerHTML = `
    <div class="control-group">
      <label>Width</label>
      <input type="number" id="canvas-width" min="100" max="4000" step="100" value="${state.canvas.width}">
    </div>
    <div class="control-group">
      <label>Height</label>
      <input type="number" id="canvas-height" min="100" max="4000" step="100" value="${state.canvas.height}">
    </div>
    <div class="control-group">
      <label>Background Color</label>
      <input type="color" id="canvas-bg" value="${state.canvas.background}">
    </div>
    <div class="checkbox-group">
      <input type="checkbox" id="canvas-transparent" ${state.canvas.background === 'transparent' ? 'checked' : ''}>
      <label for="canvas-transparent">Transparent</label>
    </div>
  `;

  container.querySelector('#canvas-width').addEventListener('change', (e) => {
    setState({ canvas: { width: parseInt(e.target.value) } });
  });
  container.querySelector('#canvas-height').addEventListener('change', (e) => {
    setState({ canvas: { height: parseInt(e.target.value) } });
  });
  container.querySelector('#canvas-bg').addEventListener('input', (e) => {
    setState({ canvas: { background: e.target.value } });
  });
  container.querySelector('#canvas-transparent').addEventListener('change', (e) => {
    setState({ canvas: { background: e.target.checked ? 'transparent' : '#ffffff' } });
  });
}

export function renderScalingControls(container, state, setState) {
  const s = state.scaling;

  container.innerHTML = `
    <div class="control-group">
      <label>Mode</label>
      <select id="scale-mode">
        <option value="auto-fit" ${s.mode === 'auto-fit' ? 'selected' : ''}>Auto-fit</option>
        <option value="manual" ${s.mode === 'manual' ? 'selected' : ''}>Manual</option>
      </select>
    </div>

    <div id="manual-scale" style="display:${s.mode === 'manual' ? 'block' : 'none'}">
      <div class="control-group">
        <label>Scale Factor</label>
        <div class="control-row">
          <input type="range" id="scale-factor" min="0.1" max="10" step="0.1" value="${s.factor}">
          <input type="number" id="scale-factor-num" min="0.1" max="10" step="0.1" value="${s.factor}">
        </div>
      </div>
    </div>

    <div class="control-group">
      <label>Padding</label>
      <div class="control-row">
        <input type="range" id="scale-padding" min="0" max="200" step="5" value="${s.padding}">
        <input type="number" id="scale-padding-num" min="0" max="200" step="5" value="${s.padding}">
      </div>
    </div>

    <div class="checkbox-group">
      <input type="checkbox" id="scale-aspect" ${s.maintainAspectRatio ? 'checked' : ''}>
      <label for="scale-aspect">Maintain Aspect Ratio</label>
    </div>
  `;

  container.querySelector('#scale-mode').addEventListener('change', (e) => {
    container.querySelector('#manual-scale').style.display = e.target.value === 'manual' ? 'block' : 'none';
    setState({ scaling: { mode: e.target.value } });
  });

  const sync = (rangeId, numId, fn) => {
    const range = container.querySelector(`#${rangeId}`);
    const num = container.querySelector(`#${numId}`);
    if (!range || !num) return;
    const handler = (e) => {
      const v = parseFloat(e.target.value);
      range.value = v;
      num.value = v;
      fn(v);
    };
    range.addEventListener('input', handler);
    num.addEventListener('input', handler);
  };

  sync('scale-factor', 'scale-factor-num', v => setState({ scaling: { factor: v } }));
  sync('scale-padding', 'scale-padding-num', v => setState({ scaling: { padding: v } }));

  container.querySelector('#scale-aspect').addEventListener('change', (e) => {
    setState({ scaling: { maintainAspectRatio: e.target.checked } });
  });
}

export function renderExportControls(container, state, stateManager) {
  container.innerHTML = `
    <h4 style="font-size:12px;margin:0 0 8px;color:#555;">Export</h4>
    <div class="button-row">
      <button class="btn btn-primary" id="export-svg">Export SVG</button>
      <button class="btn btn-primary" id="export-png">Export PNG</button>
    </div>

    <h4 style="font-size:12px;margin:12px 0 8px;color:#555;">Configuration</h4>
    <div class="button-row">
      <button class="btn" id="save-config">Save Config</button>
      <button class="btn" id="load-config">Load Config</button>
    </div>
    <input type="file" id="config-file-input" accept=".json" style="display:none">

    <h4 style="font-size:12px;margin:12px 0 8px;color:#555;">Presets</h4>
    <div class="button-row">
      <button class="btn btn-sm" id="preset-spiral">Spiral</button>
      <button class="btn btn-sm" id="preset-harmonograph">Harmonograph</button>
      <button class="btn btn-sm" id="preset-mandala">Mandala</button>
      <button class="btn btn-sm" id="preset-grid">Grid</button>
    </div>
  `;

  container.querySelector('#export-svg').addEventListener('click', () => {
    exportSVG(document.getElementById('main-svg'));
    showToast('SVG exported', 'success');
  });

  container.querySelector('#export-png').addEventListener('click', () => {
    exportPNG(document.getElementById('main-svg'), state.canvas.width * 2, state.canvas.height * 2);
    showToast('PNG exported', 'success');
  });

  container.querySelector('#save-config').addEventListener('click', () => {
    downloadText(stateManager.exportJSON(), 'pattern-config.json');
    showToast('Configuration saved', 'success');
  });

  const fileInput = container.querySelector('#config-file-input');
  container.querySelector('#load-config').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (stateManager.importJSON(ev.target.result)) {
        showToast('Configuration loaded', 'success');
      } else {
        showToast('Invalid configuration file', 'error');
      }
    };
    reader.readAsText(file);
  });

  // Presets
  container.querySelector('#preset-spiral').addEventListener('click', () => {
    stateManager.setState({
      patternType: 'spiral',
      patternParams: {
        spiral: { functionType: 'fermat', exponent: 0.5, offset: 0, scale: 1.0, angleOffset: 0, turns: 20, pointsPerTurn: 60, sizeFunction: { type: 'none', exponent: 1, offset: 0, scale: 1 } }
      },
      renderingMode: { lines: { enabled: true, curveMode: 'catmull-rom', strokeWidth: 1.5, strokeColor: '#2244aa', strokeDashArray: '', lineCap: 'round', lineJoin: 'round' }, objects: { enabled: false } },
      loopStops: { color: [{ position: 0, value: '#ff3366' }, { position: 50, value: '#3366ff' }, { position: 100, value: '#33ff66' }], width: [{ position: 0, value: 1 }, { position: 100, value: 3 }], opacity: [{ position: 0, value: 1 }, { position: 100, value: 1 }] }
    }, true);
  });

  container.querySelector('#preset-harmonograph').addEventListener('click', () => {
    stateManager.setState({
      patternType: 'harmonograph',
      patternParams: {
        harmonograph: {
          pendulums: [
            { frequency: 2.01, amplitude: 150, phase: 0, decay: 0.001, axis: 'x' },
            { frequency: 3.0, amplitude: 150, phase: Math.PI / 4, decay: 0.0015, axis: 'y' },
            { frequency: 3.01, amplitude: 50, phase: Math.PI / 2, decay: 0.001, axis: 'x' }
          ],
          start: 0, length: 60, steps: 8000
        }
      },
      renderingMode: { lines: { enabled: true, curveMode: 'catmull-rom', strokeWidth: 1, strokeColor: '#333', strokeDashArray: '', lineCap: 'round', lineJoin: 'round' }, objects: { enabled: false } },
      loopStops: { color: [{ position: 0, value: '#dd2255' }, { position: 100, value: '#2255dd' }], width: [{ position: 0, value: 1 }, { position: 100, value: 0.5 }], opacity: [{ position: 0, value: 1 }, { position: 100, value: 0.3 }] }
    }, true);
  });

  container.querySelector('#preset-mandala').addEventListener('click', () => {
    stateManager.setState({
      patternType: 'geometric',
      patternParams: {
        geometric: { layoutType: 'concentric', radius: 30, cols: 5, rows: 5, layers: 4, rings: 8, orientation: 0 }
      },
      renderingMode: { lines: { enabled: false }, objects: { enabled: true, type: 'circle', size: 8, fill: '#4488cc', stroke: '#224466', strokeWidth: 1, rotation: 0, customSVG: '' } },
      loopStops: { color: [{ position: 0, value: '#ff6633' }, { position: 50, value: '#6633ff' }, { position: 100, value: '#33ffcc' }], width: [{ position: 0, value: 4 }, { position: 100, value: 12 }], opacity: [{ position: 0, value: 1 }, { position: 100, value: 0.6 }] }
    }, true);
  });

  container.querySelector('#preset-grid').addEventListener('click', () => {
    stateManager.setState({
      patternType: 'grid',
      patternParams: {
        grid: { gridType: 'hexagonal', rows: 12, columns: 12, cellSize: 40 }
      },
      renderingMode: { lines: { enabled: false }, objects: { enabled: true, type: 'circle', size: 10, fill: '#336699', stroke: '#114477', strokeWidth: 1, rotation: 0, customSVG: '' } },
      loopStops: { color: [{ position: 0, value: '#ff9900' }, { position: 100, value: '#0099ff' }], width: [{ position: 0, value: 5 }, { position: 100, value: 15 }], opacity: [{ position: 0, value: 1 }, { position: 100, value: 1 }] }
    }, true);
  });
}

function showToast(msg, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
