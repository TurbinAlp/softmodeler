declare module 'diagram-js/lib/draw/BaseRenderer' {
  export default class BaseRenderer {
    constructor(eventBus: any, renderPriority: number);
    canRender(element: any): boolean;
    drawShape(parentGfx: SVGElement, element: any): SVGElement;
    drawConnection(parentGfx: SVGElement, element: any): SVGElement;
  }
}
