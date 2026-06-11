import { useContext } from "react";
import { DmnModelerContext } from "../context/DmnModelerContext.js";
import type { DmnModeler } from "../types.js";

/**
 * Returns the active dmn-js Modeler instance from the nearest provider, or
 * `null` when the active tab is not a DMN model.
 */
export function useDmnModeler(): DmnModeler | null {
  return useContext(DmnModelerContext);
}
