/**
 * Custom bpmn-js renderer that draws distinct icons for Flowable task types
 * (http, mail, dmn, camel) instead of the default ServiceTask gear icon.
 *
 * Registers directly on the eventBus at priority 1500 (above BpmnRenderer's 1000)
 * to intercept rendering of ServiceTasks with a flowable:type attribute.
 */

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */

const HIGH_PRIORITY = 1500;

// SVG path data for Flowable task type icons (16x16 viewbox, placed at top-left of task)
const FLOWABLE_ICONS: Record<string, string> = {
  // Globe icon
  http: 'M8 1C4.134 1 1 4.134 1 8s3.134 7 7 7 7-3.134 7-7-3.134-7-7-7zm5.6 4h-2.4c-.26-1.3-.7-2.4-1.26-3.16A5.81 5.81 0 0 1 13.6 5zM8 2.2c.78.92 1.38 2.02 1.66 3.3H6.34C6.62 4.22 7.22 3.12 8 2.2zM2.12 9.5a5.9 5.9 0 0 1 0-3h2.76a12 12 0 0 0 0 3H2.12zm.28 1.5h2.4c.26 1.3.7 2.4 1.26 3.16A5.81 5.81 0 0 1 2.4 11zm2.4-6H2.4a5.81 5.81 0 0 1 3.66-3.16C5.5 2.6 5.06 3.7 4.8 5zM8 13.8c-.78-.92-1.38-2.02-1.66-3.3h3.32c-.28 1.28-.88 2.38-1.66 3.3zm2.04-4.3H5.96a10.5 10.5 0 0 1 0-3h4.08a10.5 10.5 0 0 1 0 3zm.22 4.66c.56-.76 1-1.86 1.26-3.16h2.4a5.81 5.81 0 0 1-3.66 3.16zm1.54-4.66a12 12 0 0 0 0-3h2.76a5.9 5.9 0 0 1 0 3H11.8z',
  // Envelope icon
  mail: 'M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12.5v-9zm1.5-.5a.5.5 0 0 0-.5.5v.22l5 3.12 5-3.12V3.5a.5.5 0 0 0-.5-.5h-9zM14 4.88l-4.68 2.92L14 10.72V4.88zM13.86 11.88l-5.24-3.26L8 9.02l-.62-.4-5.24 3.26a.5.5 0 0 0 .36.12h9a.5.5 0 0 0 .36-.12zM2 10.72l4.68-2.92L2 4.88v5.84z',
  // Table/decision icon
  dmn: 'M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12.5v-9zM3.5 3a.5.5 0 0 0-.5.5V5h10V3.5a.5.5 0 0 0-.5-.5h-9zM13 6H3v2.5h4.5V6zm0 0v2.5H8.5V6zm0 3.5H8.5V12h4a.5.5 0 0 0 .5-.5V9.5zM7.5 12V9.5H3v2a.5.5 0 0 0 .5.5h4z',
  // Route/integration icon
  camel: 'M2 4h3.586l2.707 2.707a1 1 0 0 1 0 1.414L5.586 10.828 5.586 11H2v-1.5h2.914l2.293-2.293L4.914 4.914H2V4zm12 0H10.414L7.707 6.707a1 1 0 0 0 0 1.414l2.707 2.707V11H14v-1.5h-2.914L8.793 7.207l2.293-2.293H14V4z',
};

function getFlowableType(element: any): string | null {
  const bo = element.businessObject;
  if (!bo || element.type !== 'bpmn:ServiceTask') return null;
  const ft = bo.get?.('flowable:type') ?? bo.$attrs?.['flowable:type'];
  return ft && ft in FLOWABLE_ICONS ? ft : null;
}

function FlowableRenderer(this: any, eventBus: any, bpmnRenderer: any) {
  this.bpmnRenderer = bpmnRenderer;

  eventBus.on('render.shape', HIGH_PRIORITY, (evt: any, context: any) => {
    const { element, gfx, attrs } = context;

    const flowableType = getFlowableType(element);
    if (!flowableType) return;

    // Let BpmnRenderer draw the standard ServiceTask first
    const shape = this.bpmnRenderer.drawShape(gfx, element, attrs);

    // Remove the default gear icon elements
    // BpmnRenderer adds: circle(translate(6,6)), path, circle(translate(11,10)), path
    const toRemove: Element[] = [];
    for (const child of Array.from(gfx.children)) {
      const el = child as SVGElement;
      const tag = el.tagName?.toLowerCase();
      const t = el.getAttribute?.('transform') ?? '';
      if (tag === 'circle' && (t.includes('translate(6') || t.includes('translate(11'))) {
        toRemove.push(el);
      }
    }
    // Also remove the path elements right after each gear circle
    const children = Array.from(gfx.children);
    for (const circleEl of toRemove) {
      const idx = children.indexOf(circleEl);
      if (idx >= 0 && idx + 1 < children.length) {
        const nextEl = children[idx + 1] as SVGElement;
        if (nextEl.tagName?.toLowerCase() === 'path') {
          toRemove.push(nextEl);
        }
      }
    }
    for (const el of toRemove) {
      el.remove();
    }

    // Draw custom Flowable icon
    const iconPath = FLOWABLE_ICONS[flowableType];
    if (iconPath) {
      const ns = 'http://www.w3.org/2000/svg';
      const g = document.createElementNS(ns, 'g');
      g.setAttribute('transform', 'translate(4, 4)');

      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', iconPath);
      // Use the CSS property (not the presentation attribute) so the themed
      // slate-blue variable resolves; `fill="var(...)"` would not.
      path.style.fill = 'var(--color-slate-blue)';
      path.setAttribute('stroke', 'none');
      g.appendChild(path);

      gfx.appendChild(g);
    }

    return shape;
  });
}

(FlowableRenderer as any).$inject = ['eventBus', 'bpmnRenderer'];

/** bpmn-js module definition */
export const flowableRendererModule = {
  __init__: ['flowableRenderer'],
  flowableRenderer: ['type', FlowableRenderer],
};
