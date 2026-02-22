/**
 * Geometric/Circle pattern controls
 */
export function renderGeometricControls(container, params, setParams) {
  const p = params;

  container.innerHTML = `
    <div class="control-group">
      <label>Layout Type</label>
      <select id="geo-layout">
        <option value="concentric" ${p.layoutType === 'concentric' ? 'selected' : ''}>Concentric Rings</option>
        <option value="squareGrid" ${p.layoutType === 'squareGrid' ? 'selected' : ''}>Square Grid</option>
        <option value="hexGrid" ${p.layoutType === 'hexGrid' ? 'selected' : ''}>Hex Grid</option>
        <option value="triangleGrid" ${p.layoutType === 'triangleGrid' ? 'selected' : ''}>Triangle Grid</option>
        <option value="vesicaPiscis" ${p.layoutType === 'vesicaPiscis' ? 'selected' : ''}>Vesica Piscis</option>
      </select>
    </div>

    <div class="control-group">
      <label>Radius</label>
      <div class="control-row">
        <input type="range" id="geo-radius" min="10" max="100" step="1" value="${p.radius}">
        <input type="number" id="geo-radius-num" min="10" max="100" step="1" value="${p.radius}">
      </div>
    </div>

    <div id="geo-grid-params" style="display:${['squareGrid', 'hexGrid', 'triangleGrid', 'vesicaPiscis'].includes(p.layoutType) ? 'block' : 'none'}">
      <div class="control-group">
        <label>Columns</label>
        <div class="control-row">
          <input type="range" id="geo-cols" min="1" max="20" step="1" value="${p.cols}">
          <input type="number" id="geo-cols-num" min="1" max="20" step="1" value="${p.cols}">
        </div>
      </div>
      <div class="control-group">
        <label>Rows</label>
        <div class="control-row">
          <input type="range" id="geo-rows" min="1" max="20" step="1" value="${p.rows}">
          <input type="number" id="geo-rows-num" min="1" max="20" step="1" value="${p.rows}">
        </div>
      </div>
    </div>

    <div id="geo-ring-params" style="display:${p.layoutType === 'concentric' ? 'block' : 'none'}">
      <div class="control-group">
        <label>Rings</label>
        <div class="control-row">
          <input type="range" id="geo-rings" min="1" max="10" step="1" value="${p.rings}">
          <input type="number" id="geo-rings-num" min="1" max="10" step="1" value="${p.rings}">
        </div>
      </div>
      <div class="control-group">
        <label>Layers</label>
        <div class="control-row">
          <input type="range" id="geo-layers" min="1" max="6" step="1" value="${p.layers}">
          <input type="number" id="geo-layers-num" min="1" max="6" step="1" value="${p.layers}">
        </div>
      </div>
    </div>

    <div class="control-group">
      <label>Orientation (degrees)</label>
      <div class="control-row">
        <input type="range" id="geo-orient" min="0" max="360" step="1" value="${p.orientation}">
        <input type="number" id="geo-orient-num" min="0" max="360" step="1" value="${p.orientation}">
      </div>
    </div>
  `;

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

  sync('geo-radius', 'geo-radius-num', v => setParams({ radius: v }));
  sync('geo-cols', 'geo-cols-num', v => setParams({ cols: v }));
  sync('geo-rows', 'geo-rows-num', v => setParams({ rows: v }));
  sync('geo-rings', 'geo-rings-num', v => setParams({ rings: v }));
  sync('geo-layers', 'geo-layers-num', v => setParams({ layers: v }));
  sync('geo-orient', 'geo-orient-num', v => setParams({ orientation: v }));

  container.querySelector('#geo-layout').addEventListener('change', (e) => {
    const type = e.target.value;
    container.querySelector('#geo-grid-params').style.display =
      ['squareGrid', 'hexGrid', 'triangleGrid', 'vesicaPiscis'].includes(type) ? 'block' : 'none';
    container.querySelector('#geo-ring-params').style.display =
      type === 'concentric' ? 'block' : 'none';
    setParams({ layoutType: type });
  });
}
