/**
 * Spiral-specific controls
 */
export function renderSpiralControls(container, params, setParams) {
  const p = params;

  container.innerHTML = `
    <div class="control-group">
      <label>Spiral Function</label>
      <select id="spiral-function">
        <option value="fermat" ${p.functionType === 'fermat' ? 'selected' : ''}>Fermat (r = sqrt(t) * K)</option>
        <option value="power" ${p.functionType === 'power' ? 'selected' : ''}>Power (r = t^exp)</option>
        <option value="exponential" ${p.functionType === 'exponential' ? 'selected' : ''}>Exponential (r = e^(t*s))</option>
        <option value="logarithmic" ${p.functionType === 'logarithmic' ? 'selected' : ''}>Logarithmic (r = log(t+o)*s)</option>
        <option value="sigmoid" ${p.functionType === 'sigmoid' ? 'selected' : ''}>Sigmoid</option>
        <option value="inverse" ${p.functionType === 'inverse' ? 'selected' : ''}>Inverse (r = 1/t)</option>
      </select>
    </div>

    <div class="control-group">
      <label>Exponent / Rate</label>
      <div class="control-row">
        <input type="range" id="spiral-exponent" min="-10" max="10" step="0.1" value="${p.exponent}">
        <input type="number" id="spiral-exponent-num" min="-100" max="100" step="0.1" value="${p.exponent}">
      </div>
    </div>

    <div class="control-group">
      <label>Offset</label>
      <div class="control-row">
        <input type="range" id="spiral-offset" min="-2" max="2" step="0.1" value="${p.offset}">
        <input type="number" id="spiral-offset-num" min="-2" max="2" step="0.1" value="${p.offset}">
      </div>
    </div>

    <div class="control-group">
      <label>Scale</label>
      <div class="control-row">
        <input type="range" id="spiral-scale" min="0.1" max="3" step="0.1" value="${p.scale}">
        <input type="number" id="spiral-scale-num" min="0.1" max="3" step="0.1" value="${p.scale}">
      </div>
    </div>

    <div class="control-group">
      <label>Angle Offset (radians)</label>
      <div class="control-row">
        <input type="range" id="spiral-angle" min="0" max="6.283" step="0.01" value="${p.angleOffset}">
        <input type="number" id="spiral-angle-num" min="0" max="6.283" step="0.01" value="${p.angleOffset}">
      </div>
    </div>

    <div class="control-group">
      <label>Turns</label>
      <div class="control-row">
        <input type="range" id="spiral-turns" min="1" max="100" step="1" value="${p.turns}">
        <input type="number" id="spiral-turns-num" min="1" max="100" step="1" value="${p.turns}">
      </div>
    </div>

    <div class="control-group">
      <label>Points Per Turn</label>
      <div class="control-row">
        <input type="range" id="spiral-ppt" min="3" max="200" step="1" value="${p.pointsPerTurn}">
        <input type="number" id="spiral-ppt-num" min="3" max="200" step="1" value="${p.pointsPerTurn}">
      </div>
    </div>

    <h4 style="font-size:12px;margin:10px 0 6px;color:#555;">Size Variation Function</h4>
    <div class="control-group">
      <label>Size Function</label>
      <select id="size-function">
        <option value="none" ${p.sizeFunction.type === 'none' ? 'selected' : ''}>None (uniform)</option>
        <option value="power" ${p.sizeFunction.type === 'power' ? 'selected' : ''}>Power</option>
        <option value="exponential" ${p.sizeFunction.type === 'exponential' ? 'selected' : ''}>Exponential</option>
        <option value="logarithmic" ${p.sizeFunction.type === 'logarithmic' ? 'selected' : ''}>Logarithmic</option>
        <option value="sigmoid" ${p.sizeFunction.type === 'sigmoid' ? 'selected' : ''}>Sigmoid</option>
      </select>
    </div>

    <div id="size-func-params" style="display:${p.sizeFunction.type !== 'none' ? 'block' : 'none'}">
      <div class="control-group">
        <label>Size Exponent</label>
        <div class="control-row">
          <input type="range" id="size-exp" min="0.1" max="5" step="0.1" value="${p.sizeFunction.exponent}">
          <input type="number" id="size-exp-num" min="0.1" max="5" step="0.1" value="${p.sizeFunction.exponent}">
        </div>
      </div>
      <div class="control-group">
        <label>Size Scale</label>
        <div class="control-row">
          <input type="range" id="size-scale" min="0.1" max="5" step="0.1" value="${p.sizeFunction.scale}">
          <input type="number" id="size-scale-num" min="0.1" max="5" step="0.1" value="${p.sizeFunction.scale}">
        </div>
      </div>
    </div>
  `;

  const sync = (rangeId, numId, fn) => {
    const range = container.querySelector(`#${rangeId}`);
    const num = container.querySelector(`#${numId}`);
    if (!range || !num) return;
    const handler = (e) => {
      const val = parseFloat(e.target.value);
      range.value = val;
      num.value = val;
      fn(val);
    };
    range.addEventListener('input', handler);
    num.addEventListener('input', handler);
  };

  sync('spiral-exponent', 'spiral-exponent-num', v => setParams({ exponent: v }));
  sync('spiral-offset', 'spiral-offset-num', v => setParams({ offset: v }));
  sync('spiral-scale', 'spiral-scale-num', v => setParams({ scale: v }));
  sync('spiral-angle', 'spiral-angle-num', v => setParams({ angleOffset: v }));
  sync('spiral-turns', 'spiral-turns-num', v => setParams({ turns: v }));
  sync('spiral-ppt', 'spiral-ppt-num', v => setParams({ pointsPerTurn: v }));
  sync('size-exp', 'size-exp-num', v => setParams({ sizeFunction: { ...p.sizeFunction, exponent: v } }));
  sync('size-scale', 'size-scale-num', v => setParams({ sizeFunction: { ...p.sizeFunction, scale: v } }));

  container.querySelector('#spiral-function').addEventListener('change', (e) => {
    setParams({ functionType: e.target.value });
  });

  container.querySelector('#size-function').addEventListener('change', (e) => {
    container.querySelector('#size-func-params').style.display = e.target.value !== 'none' ? 'block' : 'none';
    setParams({ sizeFunction: { ...p.sizeFunction, type: e.target.value } });
  });
}
