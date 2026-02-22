/**
 * SVG DOM manipulation utilities
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Create an SVG element with attributes
 */
export function createSVGElement(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val);
  }
  return el;
}

/**
 * Clear all children of an element
 */
export function clearElement(el) {
  while (el.firstChild) {
    el.removeChild(el.firstChild);
  }
}

/**
 * Set multiple attributes on an element
 */
export function setAttributes(el, attrs) {
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val);
  }
}
