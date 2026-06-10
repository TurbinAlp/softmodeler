// Minimal type declarations for deps that ship no types.

declare module "bpmn-auto-layout" {
  /** Generate diagram-interchange layout for BPMN XML, returning laid-out XML. */
  export function layoutProcess(xml: string): Promise<string>;
}

declare module "bpmn-moddle" {
  export interface ParseResult {
    rootElement: any;
    references: any[];
    warnings: any[];
    elementsById: Record<string, any>;
  }
  export class BpmnModdle {
    constructor(extensions?: Record<string, unknown>);
    fromXML(xml: string): Promise<ParseResult>;
    toXML(element: any, options?: Record<string, unknown>): Promise<{ xml: string }>;
  }
}
