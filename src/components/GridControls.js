/**
 * Grid pattern controls
 * Each grid type sets a default tessellating shape automatically.
 */

/** Map grid types to their natural tessellating object shape */
const GRID_DEFAULT_SHAPE = {
  square: 'square',
  triangular: 'triangle',
  hexagonal: 'hexagon'
};

export function renderGridControls(container, params, setParams, setState) {
  const p = params;

  container.innerHTML = `
    <div class="control-group">
      <label>Grid Type</label>
      <select id="grid-type">
        <option value="square" ${p.gridType === 'square' ? 'selected' : ''}>Square Grid</option>
        <option value="triangular" ${p.gridType === 'triangular' ? 'selected' : ''}>Triangular Grid</option>
        <option value="hexagonal" ${p.gridType === 'hexagonal' ? 'selected' : ''}>Hexagonal Grid</option>
      </select>
    </div>

    <div class="control-group">
      <label>Rows</label>
      <div class="control-row">
        <input type="range" id="grid-rows" min="1" max="50" step="1" value="${p.rows}">
        <input type="number" id="grid-rows-num" min="1" max="50" step="1" value="${p.rows}">
      </div>
    </div>

    <div class="control-group">
      <label>Columns</label>
      <div class="control-row">
        <input type="range" id="grid-cols" min="1" max="50" step="1" value="${p.columns}">
        <input type="number" id="grid-cols-num" min="1" max="50" step="1" value="${p.columns}">
      </div>
    </div>

    <div class="control-group">
      <label>Cell Size</label>
      <div class="control-row">
        <input type="range" id="grid-cell" min="5" max="200" step="1" value="${p.cellSize}">
        <input type="number" id="grid-cell-num" min="5" max="200" step="1" value="${p.cellSize}">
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

  sync('grid-rows', 'grid-rows-num', v => setParams({ rows: v }));
  sync('grid-cols', 'grid-cols-num', v => setParams({ columns: v }));
  sync('grid-cell', 'grid-cell-num', v => setParams({ cellSize: v }));

  container.querySelector('#grid-type').addEventListener('change', (e) => {
    const gridType = e.target.value;
    const defaultShape = GRID_DEFAULT_SHAPE[gridType] || 'square';
    // Update grid type AND switch rendering to matching tessellating shape
    setParams({ gridType });
    setState({
      renderingMode: {
        lines: { enabled: false },
        objects: { enabled: true, type: defaultShape }
      }
    });
  });
}
