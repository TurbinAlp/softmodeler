const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Globe/network icon for HTTP Task.
 * Creates an SVG group element with the icon paths.
 */
export function createHttpTaskIcon(parentGfx: SVGElement, x: number, y: number): SVGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.setAttribute('transform', `translate(${x}, ${y})`);

  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', '8');
  circle.setAttribute('cy', '8');
  circle.setAttribute('r', '7');
  circle.setAttribute('fill', 'none');
  circle.setAttribute('stroke', '#1e40af');
  circle.setAttribute('stroke-width', '1.5');
  group.appendChild(circle);

  // Horizontal line
  const hLine = document.createElementNS(SVG_NS, 'line');
  hLine.setAttribute('x1', '1');
  hLine.setAttribute('y1', '8');
  hLine.setAttribute('x2', '15');
  hLine.setAttribute('y2', '8');
  hLine.setAttribute('stroke', '#1e40af');
  hLine.setAttribute('stroke-width', '1.2');
  group.appendChild(hLine);

  // Vertical ellipse
  const ellipse = document.createElementNS(SVG_NS, 'ellipse');
  ellipse.setAttribute('cx', '8');
  ellipse.setAttribute('cy', '8');
  ellipse.setAttribute('rx', '3.5');
  ellipse.setAttribute('ry', '7');
  ellipse.setAttribute('fill', 'none');
  ellipse.setAttribute('stroke', '#1e40af');
  ellipse.setAttribute('stroke-width', '1.2');
  group.appendChild(ellipse);

  parentGfx.appendChild(group);
  return group;
}
