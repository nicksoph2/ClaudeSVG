/**
 * Rendering mode controls (lines, objects, hybrid, text path)
 */
export function renderRenderingControls(container, state, setState) {
  const rm = state.renderingMode;

  container.innerHTML = `
    <div class="tabs">
      <button class="tab-btn ${rm.lines.enabled && !rm.objects.enabled ? 'active' : ''}" data-tab="lines">Lines</button>
      <button class="tab-btn ${rm.objects.enabled && !rm.lines.enabled ? 'active' : ''}" data-tab="objects">Objects</button>
      <button class="tab-btn ${rm.lines.enabled && rm.objects.enabled ? 'active' : ''}" data-tab="hybrid">Hybrid</button>
    </div>

    <!-- Lines Tab -->
    <div class="tab-content ${rm.lines.enabled ? 'active' : ''}" id="tab-lines">
      <div class="control-group">
        <label>Curve Mode</label>
        <select id="curve-mode">
          <option value="straight" ${rm.lines.curveMode === 'straight' ? 'selected' : ''}>Straight Lines</option>
          <option value="catmull-rom" ${rm.lines.curveMode === 'catmull-rom' ? 'selected' : ''}>Catmull-Rom Spline</option>
        </select>
      </div>
      <div class="control-group">
        <label>Stroke Width</label>
        <div class="control-row">
          <input type="range" id="stroke-width" min="0.1" max="50" step="0.1" value="${rm.lines.strokeWidth}">
          <input type="number" id="stroke-width-num" min="0.1" max="50" step="0.1" value="${rm.lines.strokeWidth}" style="width:60px">
        </div>
      </div>
      <div class="control-group">
        <label>Stroke Color</label>
        <input type="color" id="stroke-color" value="${rm.lines.strokeColor}">
      </div>
      <div class="control-group">
        <label>Line Cap</label>
        <select id="line-cap">
          <option value="butt" ${rm.lines.lineCap === 'butt' ? 'selected' : ''}>Butt</option>
          <option value="round" ${rm.lines.lineCap === 'round' ? 'selected' : ''}>Round</option>
          <option value="square" ${rm.lines.lineCap === 'square' ? 'selected' : ''}>Square</option>
        </select>
      </div>
      <div class="control-group">
        <label>Line Join</label>
        <select id="line-join">
          <option value="miter" ${rm.lines.lineJoin === 'miter' ? 'selected' : ''}>Miter</option>
          <option value="round" ${rm.lines.lineJoin === 'round' ? 'selected' : ''}>Round</option>
          <option value="bevel" ${rm.lines.lineJoin === 'bevel' ? 'selected' : ''}>Bevel</option>
        </select>
      </div>
      <div class="control-group">
        <label>Dash Array (e.g. 5,3)</label>
        <input type="text" id="dash-array" value="${rm.lines.strokeDashArray || ''}" placeholder="none">
      </div>
    </div>

    <!-- Objects Tab -->
    <div class="tab-content ${rm.objects.enabled && !rm.lines.enabled ? 'active' : ''}" id="tab-objects">
      <div class="control-group">
        <label>Shape Type</label>
        <select id="object-type">
          <option value="circle" ${rm.objects.type === 'circle' ? 'selected' : ''}>Circle</option>
          <option value="square" ${rm.objects.type === 'square' ? 'selected' : ''}>Square</option>
          <option value="triangle" ${rm.objects.type === 'triangle' ? 'selected' : ''}>Triangle</option>
          <option value="hexagon" ${rm.objects.type === 'hexagon' ? 'selected' : ''}>Hexagon</option>
          <option value="star" ${rm.objects.type === 'star' ? 'selected' : ''}>Star</option>
          <option value="text" ${rm.objects.type === 'text' ? 'selected' : ''}>Text</option>
          <option value="custom" ${rm.objects.type === 'custom' ? 'selected' : ''}>Custom SVG</option>
        </select>
      </div>
      <div class="control-group">
        <label>Size</label>
        <div class="control-row">
          <input type="range" id="object-size" min="1" max="100" step="0.5" value="${rm.objects.size}">
          <input type="number" id="object-size-num" min="1" max="100" step="0.5" value="${rm.objects.size}" style="width:60px">
        </div>
      </div>
      <div class="control-group">
        <label>Fill Color</label>
        <input type="color" id="object-fill" value="${rm.objects.fill}">
      </div>
      <div class="control-group">
        <label>Stroke Color</label>
        <input type="color" id="object-stroke" value="${rm.objects.stroke}">
      </div>
      <div class="control-group">
        <label>Rotation</label>
        <div class="control-row">
          <input type="range" id="object-rotation" min="0" max="360" step="1" value="${rm.objects.rotation}">
          <input type="number" id="object-rotation-num" min="0" max="360" value="${rm.objects.rotation}" style="width:60px">
        </div>
      </div>
      <div class="control-group" id="custom-svg-group" style="display:${rm.objects.type === 'custom' || rm.objects.type === 'text' ? 'block' : 'none'}">
        <label>${rm.objects.type === 'text' ? 'Character' : 'Custom SVG Markup'}</label>
        <input type="text" id="custom-svg" value="${rm.objects.customSVG || ''}" placeholder="${rm.objects.type === 'text' ? 'Enter character' : '<circle r=5/>'}" style="width:100%">
      </div>
    </div>

    <!-- Hybrid Tab -->
    <div class="tab-content ${rm.lines.enabled && rm.objects.enabled ? 'active' : ''}" id="tab-hybrid">
      <div class="control-group">
        <label>Layer Order</label>
        <select id="layer-order">
          <option value="objects-above" ${rm.hybrid.layerOrder === 'objects-above' ? 'selected' : ''}>Objects Above Lines</option>
          <option value="objects-below" ${rm.hybrid.layerOrder === 'objects-below' ? 'selected' : ''}>Objects Below Lines</option>
        </select>
      </div>
      <p style="font-size:11px;color:#888;margin-top:6px;">Configure line and object settings in their respective tabs.</p>
    </div>

    <!-- Text Path -->
    <div style="margin-top: 10px; border-top: 1px solid #ddd; padding-top: 8px;">
      <div class="checkbox-group">
        <input type="checkbox" id="text-path-enabled" ${rm.textPath.enabled ? 'checked' : ''}>
        <label for="text-path-enabled">Text on Path</label>
      </div>
      <div id="text-path-controls" style="display:${rm.textPath.enabled ? 'block' : 'none'}">
        <div class="control-group">
          <label>Text</label>
          <input type="text" id="text-path-text" class="text-path-input" value="${rm.textPath.text || ''}">
        </div>
        <div class="control-group">
          <label>Font Family</label>
          <select id="text-path-font">
            <option value="sans-serif" ${rm.textPath.fontFamily === 'sans-serif' ? 'selected' : ''}>Sans-serif</option>
            <option value="serif" ${rm.textPath.fontFamily === 'serif' ? 'selected' : ''}>Serif</option>
            <option value="monospace" ${rm.textPath.fontFamily === 'monospace' ? 'selected' : ''}>Monospace</option>
          </select>
        </div>
        <div class="control-group">
          <label>Font Size</label>
          <div class="control-row">
            <input type="range" id="text-path-size" min="6" max="72" step="1" value="${rm.textPath.fontSize}">
            <input type="number" id="text-path-size-num" min="6" max="72" value="${rm.textPath.fontSize}" style="width:60px">
          </div>
        </div>
      </div>
    </div>
  `;

  // Tab switching
  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      container.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      container.querySelector(`#tab-${tab}`).classList.add('active');

      const update = { renderingMode: { ...rm } };
      if (tab === 'lines') {
        update.renderingMode.lines = { ...rm.lines, enabled: true };
        update.renderingMode.objects = { ...rm.objects, enabled: false };
      } else if (tab === 'objects') {
        update.renderingMode.lines = { ...rm.lines, enabled: false };
        update.renderingMode.objects = { ...rm.objects, enabled: true };
      } else {
        update.renderingMode.lines = { ...rm.lines, enabled: true };
        update.renderingMode.objects = { ...rm.objects, enabled: true };
      }
      setState(update);
    });
  });

  // Synced range+number inputs
  const syncPair = (rangeId, numId, path) => {
    const range = container.querySelector(`#${rangeId}`);
    const num = container.querySelector(`#${numId}`);
    if (!range || !num) return;
    const handler = (e) => {
      const val = parseFloat(e.target.value);
      range.value = val;
      num.value = val;
      setState({ renderingMode: deepSet(rm, path, val) });
    };
    range.addEventListener('input', handler);
    num.addEventListener('input', handler);
  };

  syncPair('stroke-width', 'stroke-width-num', 'lines.strokeWidth');
  syncPair('object-size', 'object-size-num', 'objects.size');
  syncPair('object-rotation', 'object-rotation-num', 'objects.rotation');
  syncPair('text-path-size', 'text-path-size-num', 'textPath.fontSize');

  // Simple select/input bindings
  bindSelect(container, '#curve-mode', v => setState({ renderingMode: { lines: { curveMode: v } } }));
  bindSelect(container, '#line-cap', v => setState({ renderingMode: { lines: { lineCap: v } } }));
  bindSelect(container, '#line-join', v => setState({ renderingMode: { lines: { lineJoin: v } } }));
  bindSelect(container, '#layer-order', v => setState({ renderingMode: { hybrid: { layerOrder: v } } }));
  bindSelect(container, '#text-path-font', v => setState({ renderingMode: { textPath: { fontFamily: v } } }));

  bindInput(container, '#stroke-color', v => setState({ renderingMode: { lines: { strokeColor: v } } }));
  bindInput(container, '#object-fill', v => setState({ renderingMode: { objects: { fill: v } } }));
  bindInput(container, '#object-stroke', v => setState({ renderingMode: { objects: { stroke: v } } }));
  bindInput(container, '#dash-array', v => setState({ renderingMode: { lines: { strokeDashArray: v } } }));
  bindInput(container, '#text-path-text', v => setState({ renderingMode: { textPath: { text: v } } }));
  bindInput(container, '#custom-svg', v => setState({ renderingMode: { objects: { customSVG: v } } }));

  const objTypeSelect = container.querySelector('#object-type');
  if (objTypeSelect) {
    objTypeSelect.addEventListener('change', (e) => {
      const customGroup = container.querySelector('#custom-svg-group');
      customGroup.style.display = (e.target.value === 'custom' || e.target.value === 'text') ? 'block' : 'none';
      setState({ renderingMode: { objects: { type: e.target.value } } });
    });
  }

  const textPathCheckbox = container.querySelector('#text-path-enabled');
  if (textPathCheckbox) {
    textPathCheckbox.addEventListener('change', (e) => {
      container.querySelector('#text-path-controls').style.display = e.target.checked ? 'block' : 'none';
      setState({ renderingMode: { textPath: { enabled: e.target.checked } } });
    });
  }
}

function bindSelect(container, selector, fn) {
  const el = container.querySelector(selector);
  if (el) el.addEventListener('change', (e) => fn(e.target.value));
}

function bindInput(container, selector, fn) {
  const el = container.querySelector(selector);
  if (el) el.addEventListener('input', (e) => fn(e.target.value));
}

function deepSet(obj, path, value) {
  const parts = path.split('.');
  const result = { ...obj };
  let current = result;
  for (let i = 0; i < parts.length - 1; i++) {
    current[parts[i]] = { ...current[parts[i]] };
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
  return result;
}
