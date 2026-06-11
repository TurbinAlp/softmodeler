import DmnModeler from "dmn-js/lib/Modeler";
import { flowableDmnModdleDescriptor } from "@softmodeler/flowable-dmn-moddle";
import { simpleInputModule } from "./simple-input/index.js";
import type { DmnModeler as DmnModelerInstance } from "./types.js";

/**
 * Creates a new dmn-js Modeler instance pre-configured with the Flowable DMN
 * moddle extension and a Flowable-style operator editor for decision-table
 * input cells. dmn-js bundles the DRD, decision-table and literal-expression
 * editors in this single Modeler.
 */
export function createDmnModeler(container: HTMLElement): DmnModelerInstance {
  return new DmnModeler({
    container,
    moddleExtensions: {
      flowable: flowableDmnModdleDescriptor,
    },
    decisionTable: {
      additionalModules: [simpleInputModule],
    },
  });
}
