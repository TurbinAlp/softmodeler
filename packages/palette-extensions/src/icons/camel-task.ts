const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Route/integration icon for Camel Task (two arrows in a cycle).
 */
export function createCamelTaskIcon(parentGfx: SVGElement, x: number, y: number): SVGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.setAttribute('transform', `translate(${x}, ${y})`);

  // Right-pointing arrow (top)
  const arrowRight = document.createElementNS(SVG_NS, 'path');
  arrowRight.setAttribute('d', 'M2,5 L12,5 L9,2');
  arrowRight.setAttribute('fill', 'none');
  arrowRight.setAttribute('stroke', '#0f766e');
  arrowRight.setAttribute('stroke-width', '1.5');
  arrowRight.setAttribute('stroke-linecap', 'round');
  arrowRight.setAttribute('stroke-linejoin', 'round');
  group.appendChild(arrowRight);

  // Left-pointing arrow (bottom)
  const arrowLeft = document.createElementNS(SVG_NS, 'path');
  arrowLeft.setAttribute('d', 'M14,11 L4,11 L7,14');
  arrowLeft.setAttribute('fill', 'none');
  arrowLeft.setAttribute('stroke', '#0f766e');
  arrowLeft.setAttribute('stroke-width', '1.5');
  arrowLeft.setAttribute('stroke-linecap', 'round');
  arrowLeft.setAttribute('stroke-linejoin', 'round');
  group.appendChild(arrowLeft);

  parentGfx.appendChild(group);
  return group;
}
