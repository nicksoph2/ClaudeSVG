/**
 * Pan/zoom viewport management
 */
export class ViewportManager {
  constructor(container, svgElement, onUpdate) {
    this.container = container;
    this.svg = svgElement;
    this.onUpdate = onUpdate;

    this.pan = { x: 0, y: 0 };
    this.zoom = 1.0;
    this.minZoom = 0.1;
    this.maxZoom = 10.0;

    this._isPanning = false;
    this._lastMouse = { x: 0, y: 0 };
    this._pinchStartDist = 0;
    this._pinchStartZoom = 1;

    this._bindEvents();
    this._applyTransform();
  }

  setZoom(z) {
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, z));
    this._applyTransform();
    this._emitUpdate();
  }

  setPan(x, y) {
    this.pan.x = x;
    this.pan.y = y;
    this._applyTransform();
    this._emitUpdate();
  }

  zoomIn() { this.setZoom(this.zoom * 1.2); }
  zoomOut() { this.setZoom(this.zoom / 1.2); }

  fitToScreen() {
    const containerRect = this.container.getBoundingClientRect();
    const svgWidth = 1000;
    const svgHeight = 1000;
    const scaleX = containerRect.width / svgWidth;
    const scaleY = containerRect.height / svgHeight;
    this.zoom = Math.min(scaleX, scaleY) * 0.9;
    this.pan.x = 0;
    this.pan.y = 0;
    this._applyTransform();
    this._emitUpdate();
  }

  resetView() {
    this.zoom = 1.0;
    this.pan.x = 0;
    this.pan.y = 0;
    this._applyTransform();
    this._emitUpdate();
  }

  setState(viewportState) {
    if (viewportState.pan) {
      this.pan = { ...viewportState.pan };
    }
    if (viewportState.zoom != null) {
      this.zoom = viewportState.zoom;
    }
    this._applyTransform();
  }

  getState() {
    return { pan: { ...this.pan }, zoom: this.zoom };
  }

  _applyTransform() {
    const containerRect = this.container.getBoundingClientRect();
    const svgSize = 1000 * this.zoom;
    const x = (containerRect.width - svgSize) / 2 + this.pan.x;
    const y = (containerRect.height - svgSize) / 2 + this.pan.y;

    this.svg.style.width = svgSize + 'px';
    this.svg.style.height = svgSize + 'px';
    this.svg.style.position = 'absolute';
    this.svg.style.left = x + 'px';
    this.svg.style.top = y + 'px';
  }

  _emitUpdate() {
    if (this.onUpdate) {
      this.onUpdate({
        pan: { ...this.pan },
        zoom: this.zoom
      });
    }
  }

  _bindEvents() {
    // Mouse wheel zoom
    this.container.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      this.setZoom(this.zoom * delta);
    }, { passive: false });

    // Mouse pan
    this.container.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      this._isPanning = true;
      this._lastMouse = { x: e.clientX, y: e.clientY };
      this.container.classList.add('panning');
    });

    window.addEventListener('mousemove', (e) => {
      if (!this._isPanning) return;
      const dx = e.clientX - this._lastMouse.x;
      const dy = e.clientY - this._lastMouse.y;
      this._lastMouse = { x: e.clientX, y: e.clientY };
      this.pan.x += dx;
      this.pan.y += dy;
      this._applyTransform();
      this._emitUpdate();
    });

    window.addEventListener('mouseup', () => {
      this._isPanning = false;
      this.container.classList.remove('panning');
    });

    // Touch events
    this.container.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this._isPanning = true;
        this._lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        this._isPanning = false;
        this._pinchStartDist = this._touchDist(e.touches);
        this._pinchStartZoom = this.zoom;
      }
    }, { passive: true });

    this.container.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length === 1 && this._isPanning) {
        const dx = e.touches[0].clientX - this._lastMouse.x;
        const dy = e.touches[0].clientY - this._lastMouse.y;
        this._lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        this.pan.x += dx;
        this.pan.y += dy;
        this._applyTransform();
        this._emitUpdate();
      } else if (e.touches.length === 2) {
        const dist = this._touchDist(e.touches);
        const scale = dist / this._pinchStartDist;
        this.setZoom(this._pinchStartZoom * scale);
      }
    }, { passive: false });

    this.container.addEventListener('touchend', () => {
      this._isPanning = false;
    });

    // Double-click to fit
    this.container.addEventListener('dblclick', () => {
      this.fitToScreen();
    });

    // Keyboard
    window.addEventListener('keydown', (e) => {
      // Don't capture when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      const panStep = 30;
      switch (e.key) {
        case 'ArrowLeft': this.setPan(this.pan.x + panStep, this.pan.y); e.preventDefault(); break;
        case 'ArrowRight': this.setPan(this.pan.x - panStep, this.pan.y); e.preventDefault(); break;
        case 'ArrowUp': this.setPan(this.pan.x, this.pan.y + panStep); e.preventDefault(); break;
        case 'ArrowDown': this.setPan(this.pan.x, this.pan.y - panStep); e.preventDefault(); break;
        case '+': case '=': this.zoomIn(); e.preventDefault(); break;
        case '-': this.zoomOut(); e.preventDefault(); break;
        case ' ': this.fitToScreen(); e.preventDefault(); break;
        case 'Home': this.resetView(); e.preventDefault(); break;
      }
    });
  }

  _touchDist(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
