import BaseRenderer from 'diagram-js/lib/draw/BaseRenderer';
import type { BpmnElement, FlowableTaskType, Styles } from './types.js';
import { createHttpTaskIcon } from './icons/http-task.js';
import { createMailTaskIcon } from './icons/mail-task.js';
import { createDmnTaskIcon } from './icons/dmn-task.js';
import { createCamelTaskIcon } from './icons/camel-task.js';

const FLOWABLE_TYPES = new Set<string>(['http', 'mail', 'dmn', 'camel']);

/** Icon X offset inside the service task shape. */
const ICON_X = 4;
/** Icon Y offset inside the service task shape. */
const ICON_Y = 4;

type IconCreator = (parentGfx: SVGElement, x: number, y: number) => SVGElement;

const ICON_CREATORS: Record<FlowableTaskType, IconCreator> = {
  http: createHttpTaskIcon,
  mail: createMailTaskIcon,
  dmn: createDmnTaskIcon,
  camel: createCamelTaskIcon,
};

export default class FlowableRenderer extends BaseRenderer {
  static $inject = ['eventBus', 'styles'];

  private _styles: Styles;

  constructor(eventBus: any, styles: Styles) {
    super(eventBus, 1500);
    this._styles = styles;
  }

  canRender(element: BpmnElement): boolean {
    const bo = element.businessObject;
    if (!bo || bo.$type !== 'bpmn:ServiceTask') {
      return false;
    }
    const flowableType = bo.get('flowable:type');
    return typeof flowableType === 'string' && FLOWABLE_TYPES.has(flowableType);
  }

  drawShape(parentGfx: SVGElement, element: BpmnElement): SVGElement {
    const flowableType = element.businessObject.get('flowable:type') as FlowableTaskType;
    const creator = ICON_CREATORS[flowableType];

    if (creator) {
      return creator(parentGfx, ICON_X, ICON_Y);
    }

    // Fallback: return an empty group
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(SVG_NS, 'g');
    parentGfx.appendChild(g);
    return g;
  }
}
