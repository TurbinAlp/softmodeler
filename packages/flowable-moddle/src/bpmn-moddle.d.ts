declare module 'bpmn-moddle' {
  interface ModdleElement {
    $type: string;
    [key: string]: any;
  }

  interface FromXMLResult {
    rootElement: ModdleElement;
    elementsById: Record<string, ModdleElement>;
    references: any[];
    warnings: any[];
  }

  interface ToXMLResult {
    xml?: string;
  }

  interface ToXMLOptions {
    format?: boolean;
    preamble?: boolean;
  }

  class BpmnModdle {
    constructor(packages?: Record<string, any>);
    fromXML(xml: string): Promise<FromXMLResult>;
    toXML(element: ModdleElement, options?: ToXMLOptions): Promise<ToXMLResult>;
  }

  export default BpmnModdle;
}
