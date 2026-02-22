/**
 * Harmonograph/Pendulum-specific controls
 */
export function renderHarmonographControls(container, params, setParams) {
  const p = params;

  let pendulumHTML = '';
  p.pendulums.forEach((pen, i) => {
    pendulumHTML += `
      <div class="pendulum-item" data-index="${i}">
        <div class="pendulum-header">
          <span>Pendulum ${i + 1} (${pen.axis.toUpperCase()})</span>
          <button class="btn btn-sm btn-danger remove-pendulum" data-index="${i}" ${p.pendulums.length <= 1 ? 'disabled' : ''}>Remove</button>
        </div>
        <div class="control-group">
          <label>Axis</label>
          <div class="radio-group">
            <label><input type="radio" name="axis-${i}" value="x" ${pen.axis === 'x' ? 'checked' : ''}> X</label>
            <label><input type="radio" name="axis-${i}" value="y" ${pen.axis === 'y' ? 'checked' : ''}> Y</label>
          </div>
        </div>
        <div class="control-group">
          <label>Frequency (${pen.frequency})</label>
          <div class="control-row">
            <input type="range" class="pen-freq" data-i="${i}" min="0.1" max="10" step="0.01" value="${pen.frequency}">
            <input type="number" class="pen-freq-num" data-i="${i}" min="0.1" max="10" step="0.01" value="${pen.frequency}" style="width:65px">
          </div>
        </div>
        <div class="control-group">
          <label>Amplitude (${pen.amplitude})</label>
          <div class="control-row">
            <input type="range" class="pen-amp" data-i="${i}" min="1" max="200" step="1" value="${pen.amplitude}">
            <input type="number" class="pen-amp-num" data-i="${i}" min="1" max="200" step="1" value="${pen.amplitude}" style="width:65px">
          </div>
        </div>
        <div class="control-group">
          <label>Phase (${pen.phase.toFixed(2)})</label>
          <div class="control-row">
            <input type="range" class="pen-phase" data-i="${i}" min="0" max="6.283" step="0.01" value="${pen.phase}">
            <input type="number" class="pen-phase-num" data-i="${i}" min="0" max="6.283" step="0.01" value="${pen.phase}" style="width:65px">
          </div>
        </div>
        <div class="control-group">
          <label>Decay (${pen.decay})</label>
          <div class="control-row">
            <input type="range" class="pen-decay" data-i="${i}" min="0" max="0.1" step="0.001" value="${pen.decay}">
            <input type="number" class="pen-decay-num" data-i="${i}" min="0" max="0.1" step="0.001" value="${pen.decay}" style="width:65px">
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = `
    <div id="pendulum-list">${pendulumHTML}</div>
    <div class="button-row">
      <button class="btn btn-sm" id="add-pendulum">+ Add Pendulum</button>
    </div>

    <h4 style="font-size:12px;margin:12px 0 6px;color:#555;">Sampling</h4>
    <div class="control-group">
      <label>Start</label>
      <div class="control-row">
        <input type="range" id="harm-start" min="0" max="100" step="0.1" value="${p.start}">
        <input type="number" id="harm-start-num" min="0" max="100" step="0.1" value="${p.start}" style="width:65px">
      </div>
    </div>
    <div class="control-group">
      <label>Length (seconds)</label>
      <div class="control-row">
        <input type="range" id="harm-length" min="1" max="200" step="1" value="${p.length}">
        <input type="number" id="harm-length-num" min="1" max="200" step="1" value="${p.length}" style="width:65px">
      </div>
    </div>
    <div class="control-group">
      <label>Steps (resolution)</label>
      <div class="control-row">
        <input type="range" id="harm-steps" min="100" max="20000" step="100" value="${p.steps}">
        <input type="number" id="harm-steps-num" min="100" max="20000" step="100" value="${p.steps}" style="width:65px">
      </div>
    </div>
  `;

  // Pendulum parameter bindings
  const updatePendulum = (index, field, value) => {
    const pens = [...p.pendulums];
    pens[index] = { ...pens[index], [field]: value };
    setParams({ pendulums: pens });
  };

  const bindPenPair = (rangeClass, numClass, field) => {
    container.querySelectorAll(`.${rangeClass}`).forEach(range => {
      const i = parseInt(range.dataset.i);
      const num = container.querySelector(`.${numClass}[data-i="${i}"]`);
      const handler = (e) => {
        const v = parseFloat(e.target.value);
        range.value = v;
        if (num) num.value = v;
        updatePendulum(i, field, v);
      };
      range.addEventListener('input', handler);
      if (num) num.addEventListener('input', handler);
    });
  };

  bindPenPair('pen-freq', 'pen-freq-num', 'frequency');
  bindPenPair('pen-amp', 'pen-amp-num', 'amplitude');
  bindPenPair('pen-phase', 'pen-phase-num', 'phase');
  bindPenPair('pen-decay', 'pen-decay-num', 'decay');

  // Axis radio buttons
  container.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const i = parseInt(e.target.name.split('-')[1]);
      updatePendulum(i, 'axis', e.target.value);
    });
  });

  // Remove pendulum
  container.querySelectorAll('.remove-pendulum').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.index);
      const pens = p.pendulums.filter((_, idx) => idx !== i);
      setParams({ pendulums: pens });
    });
  });

  // Add pendulum
  container.querySelector('#add-pendulum').addEventListener('click', () => {
    const pens = [...p.pendulums, {
      frequency: 1.0 + Math.random() * 3,
      amplitude: 100,
      phase: 0,
      decay: 0.002,
      axis: p.pendulums.length % 2 === 0 ? 'x' : 'y'
    }];
    setParams({ pendulums: pens });
  });

  // Sampling controls
  const syncSampling = (rangeId, numId, field) => {
    const range = container.querySelector(`#${rangeId}`);
    const num = container.querySelector(`#${numId}`);
    const handler = (e) => {
      const v = parseFloat(e.target.value);
      range.value = v;
      num.value = v;
      setParams({ [field]: v });
    };
    range.addEventListener('input', handler);
    num.addEventListener('input', handler);
  };

  syncSampling('harm-start', 'harm-start-num', 'start');
  syncSampling('harm-length', 'harm-length-num', 'length');
  syncSampling('harm-steps', 'harm-steps-num', 'steps');
}
