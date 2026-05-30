/**
 * Type declaration for bpmn-js's Modeler entry point.
 *
 * bpmn-js ships `.d.ts` files but does not wire them up via a `types` field,
 * so `import Modeler from 'bpmn-js/lib/Modeler'` would otherwise be untyped.
 * We map the constructor to our own `BpmnModeler` interface (the slice of the
 * API this codebase uses), which gives `new Modeler(...)` a real type.
 */
declare module "bpmn-js/lib/Modeler" {
  const Modeler: {
    new (options?: Record<string, unknown>): import("./types.js").BpmnModeler;
  };
  export default Modeler;
}
