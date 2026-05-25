/** Supported Flowable service task types. */
export type FlowableTaskType = 'http' | 'mail' | 'dmn' | 'camel';

/** A single entry in the bpmn-js palette. */
export interface PaletteEntry {
  group: string;
  className: string;
  title: string;
  action: {
    click: (event: Event) => void;
    dragstart: (event: Event) => void;
  };
}

/** Shape element with a business object. */
export interface BpmnElement {
  id: string;
  type: string;
  businessObject: {
    get(key: string): unknown;
    $type: string;
    [key: string]: unknown;
  };
  width: number;
  height: number;
}

/** Minimal typing for bpmn-js Create service. */
export interface Create {
  start(event: Event, shape: unknown): void;
}

/** Minimal typing for bpmn-js ElementFactory. */
export interface ElementFactory {
  createShape(attrs: Record<string, unknown>): unknown;
}

/** Minimal typing for bpmn-js Palette. */
export interface Palette {
  registerProvider(priority: number, provider: unknown): void;
}

/** Minimal typing for bpmn-js Modeling. */
export interface Modeling {
  updateProperties(element: unknown, properties: Record<string, unknown>): void;
}

/** Minimal typing for bpmn-js Styles. */
export interface Styles {
  computeStyle(custom: Record<string, unknown>, traits: string[]): Record<string, string>;
}
