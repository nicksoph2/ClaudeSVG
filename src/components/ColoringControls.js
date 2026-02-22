/**
 * Coloring mode controls - Loop stops and Bitmap color sampling
 */
import { loadBitmapFile } from '../bitmap/imageLoader.js';

export function renderColoringControls(container, state, setState) {
  const { coloringMode, loopStops, bitmap } = state;

  container.innerHTML = `
    <div class="control-group">
      <label>Coloring Mode</label>
      <div class="radio-group">
        <label><input type="radio" name="coloring-mode" value="loop-stops" ${coloringMode === 'loop-stops' ? 'checked' : ''}> Loop Stops</label>
        <label><input type="radio" name="coloring-mode" value="bitmap" ${coloringMode === 'bitmap' ? 'checked' : ''}> Bitmap</label>
      </div>
    </div>

    <!-- Loop Stops Mode -->
    <div id="loop-stops-panel" style="display:${coloringMode === 'loop-stops' ? 'block' : 'none'}">
      <h4 style="font-size:12px;margin:8px 0 4px;color:#555;">Color Stops</h4>
      <div id="color-stops-list" class="stops-list"></div>
      <button class="btn btn-sm" id="add-color-stop">+ Add Color Stop</button>

      <h4 style="font-size:12px;margin:10px 0 4px;color:#555;">Width Stops</h4>
      <div id="width-stops-list" class="stops-list"></div>
      <button class="btn btn-sm" id="add-width-stop">+ Add Width Stop</button>

      <h4 style="font-size:12px;margin:10px 0 4px;color:#555;">Opacity Stops</h4>
      <div id="opacity-stops-list" class="stops-list"></div>
      <button class="btn btn-sm" id="add-opacity-stop">+ Add Opacity Stop</button>
    </div>

    <!-- Bitmap Mode -->
    <div id="bitmap-panel" style="display:${coloringMode === 'bitmap' ? 'block' : 'none'}">
      <div class="bitmap-drop-zone" id="bitmap-drop">
        <p>Drop image here or click to browse</p>
        <p style="font-size:10px;color:#aaa;">PNG, JPG, GIF, WebP (max 10MB)</p>
        <input type="file" id="bitmap-file" accept="image/png,image/jpeg,image/gif,image/webp">
        ${bitmap.imageData ? '<img class="bitmap-thumb" id="bitmap-thumb">' : ''}
      </div>

      <div id="bitmap-transform-controls" style="display:${bitmap.enabled ? 'block' : 'none'}">
        <div class="control-group">
          <label>X Offset</label>
          <div class="control-row">
            <input type="range" id="bmp-x" min="-1000" max="1000" step="1" value="${bitmap.transform.x}">
            <input type="number" id="bmp-x-num" min="-1000" max="1000" value="${bitmap.transform.x}" style="width:60px">
          </div>
        </div>
        <div class="control-group">
          <label>Y Offset</label>
          <div class="control-row">
            <input type="range" id="bmp-y" min="-1000" max="1000" step="1" value="${bitmap.transform.y}">
            <input type="number" id="bmp-y-num" min="-1000" max="1000" value="${bitmap.transform.y}" style="width:60px">
          </div>
        </div>
        <div class="control-group">
          <label>Scale X</label>
          <div class="control-row">
            <input type="range" id="bmp-sx" min="0.1" max="10" step="0.1" value="${bitmap.transform.scaleX}">
            <input type="number" id="bmp-sx-num" min="0.1" max="10" step="0.1" value="${bitmap.transform.scaleX}" style="width:60px">
          </div>
        </div>
        <div class="control-group">
          <label>Scale Y</label>
          <div class="control-row">
            <input type="range" id="bmp-sy" min="0.1" max="10" step="0.1" value="${bitmap.transform.scaleY}">
            <input type="number" id="bmp-sy-num" min="0.1" max="10" step="0.1" value="${bitmap.transform.scaleY}" style="width:60px">
          </div>
        </div>
        <div class="control-group">
          <label>Rotation</label>
          <div class="control-row">
            <input type="range" id="bmp-rot" min="0" max="360" step="1" value="${bitmap.transform.rotation}">
            <input type="number" id="bmp-rot-num" min="0" max="360" value="${bitmap.transform.rotation}" style="width:60px">
          </div>
        </div>

        <h4 style="font-size:12px;margin:10px 0 4px;color:#555;">Sampling</h4>
        <div class="control-group">
          <label>Method</label>
          <select id="bmp-method">
            <option value="point" ${bitmap.colorMapping.method === 'point' ? 'selected' : ''}>Point</option>
            <option value="area" ${bitmap.colorMapping.method === 'area' ? 'selected' : ''}>Area Average</option>
            <option value="weighted" ${bitmap.colorMapping.method === 'weighted' ? 'selected' : ''}>Weighted</option>
          </select>
        </div>
        <div class="control-group">
          <label>Apply To</label>
          <select id="bmp-target">
            <option value="all" ${bitmap.colorMapping.target === 'all' ? 'selected' : ''}>All Elements</option>
            <option value="lines" ${bitmap.colorMapping.target === 'lines' ? 'selected' : ''}>Lines Only</option>
            <option value="objects" ${bitmap.colorMapping.target === 'objects' ? 'selected' : ''}>Objects Only</option>
          </select>
        </div>
        <div class="control-group">
          <label>Mode</label>
          <select id="bmp-mode">
            <option value="replace" ${bitmap.colorMapping.mode === 'replace' ? 'selected' : ''}>Replace</option>
            <option value="multiply" ${bitmap.colorMapping.mode === 'multiply' ? 'selected' : ''}>Multiply</option>
            <option value="overlay" ${bitmap.colorMapping.mode === 'overlay' ? 'selected' : ''}>Overlay</option>
            <option value="luminance" ${bitmap.colorMapping.mode === 'luminance' ? 'selected' : ''}>Luminance</option>
          </select>
        </div>
        <button class="btn btn-sm btn-danger" id="remove-bitmap" style="margin-top:8px;">Remove Bitmap</button>
      </div>
    </div>
  `;

  // Render stop rows
  renderStopsList(container.querySelector('#color-stops-list'), loopStops.color, 'color',
    (stops) => setState({ loopStops: { ...loopStops, color: stops } }));
  renderStopsList(container.querySelector('#width-stops-list'), loopStops.width, 'width',
    (stops) => setState({ loopStops: { ...loopStops, width: stops } }));
  renderStopsList(container.querySelector('#opacity-stops-list'), loopStops.opacity, 'opacity',
    (stops) => setState({ loopStops: { ...loopStops, opacity: stops } }));

  // Add stop buttons
  container.querySelector('#add-color-stop').addEventListener('click', () => {
    const stops = [...loopStops.color, { position: 50, value: '#00ff00' }];
    setState({ loopStops: { ...loopStops, color: stops } });
  });
  container.querySelector('#add-width-stop').addEventListener('click', () => {
    const stops = [...loopStops.width, { position: 50, value: 2 }];
    setState({ loopStops: { ...loopStops, width: stops } });
  });
  container.querySelector('#add-opacity-stop').addEventListener('click', () => {
    const stops = [...loopStops.opacity, { position: 50, value: 0.5 }];
    setState({ loopStops: { ...loopStops, opacity: stops } });
  });

  // Coloring mode toggle
  container.querySelectorAll('input[name="coloring-mode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const mode = e.target.value;
      container.querySelector('#loop-stops-panel').style.display = mode === 'loop-stops' ? 'block' : 'none';
      container.querySelector('#bitmap-panel').style.display = mode === 'bitmap' ? 'block' : 'none';
      setState({ coloringMode: mode });
    });
  });

  // Bitmap file upload
  const dropZone = container.querySelector('#bitmap-drop');
  const fileInput = container.querySelector('#bitmap-file');

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) handleBitmapFile(e.dataTransfer.files[0], setState);
  });
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleBitmapFile(e.target.files[0], setState);
  });

  // Bitmap transform controls
  const syncBmp = (rangeId, numId, fn) => {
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

  syncBmp('bmp-x', 'bmp-x-num', v => setState({ bitmap: { transform: { ...bitmap.transform, x: v } } }));
  syncBmp('bmp-y', 'bmp-y-num', v => setState({ bitmap: { transform: { ...bitmap.transform, y: v } } }));
  syncBmp('bmp-sx', 'bmp-sx-num', v => setState({ bitmap: { transform: { ...bitmap.transform, scaleX: v } } }));
  syncBmp('bmp-sy', 'bmp-sy-num', v => setState({ bitmap: { transform: { ...bitmap.transform, scaleY: v } } }));
  syncBmp('bmp-rot', 'bmp-rot-num', v => setState({ bitmap: { transform: { ...bitmap.transform, rotation: v } } }));

  const bindBmpSelect = (id, field) => {
    const el = container.querySelector(`#${id}`);
    if (el) el.addEventListener('change', (e) => {
      setState({ bitmap: { colorMapping: { ...bitmap.colorMapping, [field]: e.target.value } } });
    });
  };
  bindBmpSelect('bmp-method', 'method');
  bindBmpSelect('bmp-target', 'target');
  bindBmpSelect('bmp-mode', 'mode');

  // Remove bitmap
  const removeBtn = container.querySelector('#remove-bitmap');
  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      setState({ bitmap: { enabled: false, imageData: null, _bitmapData: null } });
    });
  }

  // Show thumb if bitmap loaded
  if (bitmap.imageData) {
    const thumb = container.querySelector('#bitmap-thumb');
    if (thumb) thumb.src = bitmap.imageData;
  }
}

async function handleBitmapFile(file, setState) {
  try {
    const bitmapData = await loadBitmapFile(file);
    setState({
      bitmap: {
        enabled: true,
        imageData: bitmapData.dataURL,
        _bitmapData: bitmapData
      },
      coloringMode: 'bitmap'
    });
    showToast('Bitmap loaded successfully', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderStopsList(container, stops, type, onChange) {
  container.innerHTML = '';
  stops.forEach((stop, i) => {
    const row = document.createElement('div');
    row.className = 'stop-row';

    const posInput = document.createElement('input');
    posInput.type = 'number';
    posInput.min = 0;
    posInput.max = 100;
    posInput.step = 1;
    posInput.value = stop.position;
    posInput.title = 'Position %';

    let valInput;
    if (type === 'color') {
      valInput = document.createElement('input');
      valInput.type = 'color';
      valInput.value = stop.value;
    } else {
      valInput = document.createElement('input');
      valInput.type = 'number';
      valInput.min = type === 'opacity' ? 0 : 0.1;
      valInput.max = type === 'opacity' ? 1 : 50;
      valInput.step = type === 'opacity' ? 0.05 : 0.1;
      valInput.value = stop.value;
      valInput.style.width = '60px';
    }

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-stop';
    removeBtn.innerHTML = '&times;';
    removeBtn.title = 'Remove stop';

    posInput.addEventListener('input', () => {
      const updated = [...stops];
      updated[i] = { ...updated[i], position: parseFloat(posInput.value) };
      onChange(updated);
    });

    valInput.addEventListener('input', () => {
      const updated = [...stops];
      const val = type === 'color' ? valInput.value : parseFloat(valInput.value);
      updated[i] = { ...updated[i], value: val };
      onChange(updated);
    });

    removeBtn.addEventListener('click', () => {
      onChange(stops.filter((_, idx) => idx !== i));
    });

    row.appendChild(posInput);
    row.appendChild(valInput);
    row.appendChild(removeBtn);
    container.appendChild(row);
  });
}

function showToast(msg, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
