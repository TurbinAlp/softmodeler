/**
 * Minimal type declarations for bpmn-js.
 *
 * bpmn-js does not ship comprehensive TypeScript definitions.
 * This file provides just enough to satisfy the module resolution
 * so that `import Modeler from 'bpmn-js/lib/Modeler'` compiles.
 */
declare module 'bpmn-js/lib/Modeler' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Modeler: any;
  export default Modeler;
}

