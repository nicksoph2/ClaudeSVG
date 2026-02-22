/**
 * Pattern type selector component
 * Switching to grid auto-selects objects mode with the matching tessellating shape.
 */

const GRID_DEFAULT_SHAPES = {
  square: 'square',
  triangular: 'triangle',
  hexagonal: 'hexagon'
};

export function renderPatternSelector(container, state, setState) {
  container.innerHTML = `
    <div class="control-group">
      <label>Pattern Type</label>
      <select id="pattern-type">
        <option value="spiral" ${state.patternType === 'spiral' ? 'selected' : ''}>Spiral</option>
        <option value="harmonograph" ${state.patternType === 'harmonograph' ? 'selected' : ''}>Harmonograph</option>
        <option value="geometric" ${state.patternType === 'geometric' ? 'selected' : ''}>Geometric</option>
        <option value="grid" ${state.patternType === 'grid' ? 'selected' : ''}>Grid</option>
      </select>
    </div>
  `;

  container.querySelector('#pattern-type').addEventListener('change', (e) => {
    const patternType = e.target.value;
    const update = { patternType };

    if (patternType === 'grid') {
      // Auto-switch to objects mode with the tessellating shape for current grid type
      const gridType = state.patternParams.grid.gridType || 'square';
      const defaultShape = GRID_DEFAULT_SHAPES[gridType] || 'square';
      update.renderingMode = {
        lines: { enabled: false },
        objects: { enabled: true, type: defaultShape }
      };
    }

    setState(update);
  });
}
