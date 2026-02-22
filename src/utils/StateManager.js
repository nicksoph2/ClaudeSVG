/**
 * Global state manager with observer pattern
 */
export class StateManager {
  constructor(initialState) {
    this._state = JSON.parse(JSON.stringify(initialState));
    this._listeners = [];
    this._debounceTimer = null;
    this._debounceMs = 300;
  }

  /** Get current state (returns copy) */
  getState() {
    return this._state;
  }

  /** Update state with partial object, triggers debounced re-render */
  setState(partial, immediate = false) {
    this._deepMerge(this._state, partial);
    if (immediate) {
      this._notify();
    } else {
      this._debouncedNotify();
    }
  }

  /** Subscribe to state changes */
  subscribe(fn) {
    this._listeners.push(fn);
    return () => {
      this._listeners = this._listeners.filter(l => l !== fn);
    };
  }

  /** Export state as JSON string */
  exportJSON() {
    const exportState = JSON.parse(JSON.stringify(this._state));
    // Remove non-serializable bitmap data
    if (exportState.bitmap) {
      delete exportState.bitmap._imageData;
    }
    return JSON.stringify(exportState, null, 2);
  }

  /** Import state from JSON string */
  importJSON(json) {
    try {
      const parsed = JSON.parse(json);
      this._state = parsed;
      this._notify();
      return true;
    } catch (e) {
      console.error('Invalid JSON configuration:', e);
      return false;
    }
  }

  _debouncedNotify() {
    clearTimeout(this._debounceTimer);
    this._debounceTimer = setTimeout(() => this._notify(), this._debounceMs);
  }

  _notify() {
    const state = this._state;
    this._listeners.forEach(fn => {
      try { fn(state); } catch (e) { console.error('State listener error:', e); }
    });
  }

  _deepMerge(target, source) {
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
        this._deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }
}

/** Default application state */
export function getDefaultState() {
  return {
    patternType: 'spiral',
    coloringMode: 'loop-stops',
    loopStops: {
      color: [
        { position: 0, value: '#ff0000' },
        { position: 100, value: '#0000ff' }
      ],
      width: [
        { position: 0, value: 2 },
        { position: 100, value: 2 }
      ],
      opacity: [
        { position: 0, value: 1 },
        { position: 100, value: 1 }
      ]
    },
    renderingMode: {
      lines: { enabled: true, curveMode: 'catmull-rom', strokeWidth: 2, strokeColor: '#333333', strokeDashArray: '', lineCap: 'round', lineJoin: 'round' },
      objects: { enabled: false, type: 'circle', size: 6, fill: '#333333', stroke: '#000000', strokeWidth: 1, rotation: 0, customSVG: '' },
      hybrid: { enabled: false, layerOrder: 'objects-above' },
      textPath: { enabled: false, text: 'Hello World', fontFamily: 'sans-serif', fontSize: 14 }
    },
    scaling: {
      mode: 'auto-fit',
      factor: 1.0,
      padding: 50,
      centerPoint: { x: 0.5, y: 0.5 },
      maintainAspectRatio: true,
      outputBounds: { min: 0, max: 1000 }
    },
    bitmap: {
      enabled: false,
      imageData: null,
      transform: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 },
      colorMapping: {
        method: 'point',
        target: 'all',
        mode: 'replace',
        resolution: 'high',
        colorSpace: 'rgb',
        thresholds: { minBrightness: 0, maxBrightness: 1, alpha: 0 }
      }
    },
    viewport: {
      pan: { x: 0, y: 0 },
      zoom: 1.0
    },
    patternParams: {
      spiral: {
        functionType: 'fermat',
        exponent: 0.5,
        offset: 0,
        scale: 1.0,
        angleOffset: 0,
        turns: 10,
        pointsPerTurn: 30,
        sizeFunction: { type: 'none', exponent: 1, offset: 0, scale: 1 }
      },
      harmonograph: {
        pendulums: [
          { frequency: 2.01, amplitude: 100, phase: 0, decay: 0.002, axis: 'x' },
          { frequency: 3.0, amplitude: 100, phase: Math.PI / 2, decay: 0.002, axis: 'y' }
        ],
        start: 0,
        length: 40,
        steps: 5000
      },
      geometric: {
        layoutType: 'concentric',
        radius: 50,
        cols: 5,
        rows: 5,
        layers: 3,
        rings: 5,
        orientation: 0
      },
      grid: {
        gridType: 'square',
        rows: 10,
        columns: 10,
        cellSize: 50
      }
    },
    canvas: {
      width: 1000,
      height: 1000,
      background: '#ffffff'
    },
    export: {
      format: 'svg',
      quality: 1
    }
  };
}
