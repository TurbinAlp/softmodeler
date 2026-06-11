import { createContext } from "react";
import type { DmnModeler } from "../types.js";

/**
 * React context carrying the active dmn-js Modeler instance (or null when the
 * active tab is not a DMN model). Kept separate from the bpmn-js ModelerContext
 * so the two editors never cross wires.
 */
export const DmnModelerContext = createContext<DmnModeler | null>(null);
