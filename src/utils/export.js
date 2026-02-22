/**
 * File export utilities
 */

/**
 * Export SVG element as .svg file download
 */
export function exportSVG(svgElement) {
  const clone = svgElement.cloneNode(true);
  // Remove any debug elements
  clone.querySelectorAll('.debug-overlay').forEach(el => el.remove());

  const serializer = new XMLSerializer();
  let svgString = serializer.serializeToString(clone);
  svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + svgString;

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, 'pattern.svg');
}

/**
 * Export SVG as PNG
 */
export function exportPNG(svgElement, width = 2000, height = 2000) {
  const clone = svgElement.cloneNode(true);
  clone.querySelectorAll('.debug-overlay').forEach(el => el.remove());

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    URL.revokeObjectURL(url);

    canvas.toBlob((blob) => {
      downloadBlob(blob, 'pattern.png');
    }, 'image/png');
  };
  img.src = url;
}

/**
 * Download a blob as a file
 */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Download text as a file
 */
export function downloadText(text, filename, mimeType = 'application/json') {
  const blob = new Blob([text], { type: mimeType });
  downloadBlob(blob, filename);
}
