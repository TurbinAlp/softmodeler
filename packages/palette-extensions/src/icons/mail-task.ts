const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Envelope icon for Mail Task.
 */
export function createMailTaskIcon(parentGfx: SVGElement, x: number, y: number): SVGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.setAttribute('transform', `translate(${x}, ${y})`);

  // Envelope body
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', '1');
  rect.setAttribute('y', '3');
  rect.setAttribute('width', '14');
  rect.setAttribute('height', '10');
  rect.setAttribute('rx', '1.5');
  rect.setAttribute('fill', 'none');
  rect.setAttribute('stroke', '#b45309');
  rect.setAttribute('stroke-width', '1.5');
  group.appendChild(rect);

  // Envelope flap (V shape)
  const flap = document.createElementNS(SVG_NS, 'polyline');
  flap.setAttribute('points', '1,3 8,9 15,3');
  flap.setAttribute('fill', 'none');
  flap.setAttribute('stroke', '#b45309');
  flap.setAttribute('stroke-width', '1.5');
  flap.setAttribute('stroke-linejoin', 'round');
  group.appendChild(flap);

  parentGfx.appendChild(group);
  return group;
}
