const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Table/grid icon for DMN Task.
 */
export function createDmnTaskIcon(parentGfx: SVGElement, x: number, y: number): SVGElement {
  const group = document.createElementNS(SVG_NS, 'g');
  group.setAttribute('transform', `translate(${x}, ${y})`);

  // Outer table border
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', '1');
  rect.setAttribute('y', '1');
  rect.setAttribute('width', '14');
  rect.setAttribute('height', '14');
  rect.setAttribute('rx', '1');
  rect.setAttribute('fill', 'none');
  rect.setAttribute('stroke', '#7c3aed');
  rect.setAttribute('stroke-width', '1.5');
  group.appendChild(rect);

  // Header row line
  const headerLine = document.createElementNS(SVG_NS, 'line');
  headerLine.setAttribute('x1', '1');
  headerLine.setAttribute('y1', '5');
  headerLine.setAttribute('x2', '15');
  headerLine.setAttribute('y2', '5');
  headerLine.setAttribute('stroke', '#7c3aed');
  headerLine.setAttribute('stroke-width', '1.2');
  group.appendChild(headerLine);

  // Middle row line
  const midLine = document.createElementNS(SVG_NS, 'line');
  midLine.setAttribute('x1', '1');
  midLine.setAttribute('y1', '10');
  midLine.setAttribute('x2', '15');
  midLine.setAttribute('y2', '10');
  midLine.setAttribute('stroke', '#7c3aed');
  midLine.setAttribute('stroke-width', '1.2');
  group.appendChild(midLine);

  // Vertical column divider
  const colLine = document.createElementNS(SVG_NS, 'line');
  colLine.setAttribute('x1', '8');
  colLine.setAttribute('y1', '1');
  colLine.setAttribute('x2', '8');
  colLine.setAttribute('y2', '15');
  colLine.setAttribute('stroke', '#7c3aed');
  colLine.setAttribute('stroke-width', '1.2');
  group.appendChild(colLine);

  parentGfx.appendChild(group);
  return group;
}
