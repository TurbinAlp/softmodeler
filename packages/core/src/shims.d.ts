// Minimal type declarations for deps that ship no types.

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

declare module "dmn-moddle" {
  export interface DmnParseResult {
    rootElement: any;
    references: any[];
    warnings: any[];
    elementsById: Record<string, any>;
  }
  export class DmnModdle {
    constructor(extensions?: Record<string, unknown>);
    fromXML(xml: string): Promise<DmnParseResult>;
    toXML(element: any, options?: Record<string, unknown>): Promise<{ xml: string }>;
  }
}
