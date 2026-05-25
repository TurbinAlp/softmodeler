import { useContext } from 'react';
import { ModelerContext } from '../context/ModelerContext.js';
import type { BpmnModeler } from '../types.js';

/**
 * Returns the bpmn-js Modeler instance from the nearest SoftModelerCanvas,
 * or `null` if the modeler is not yet initialised.
 */
export function useModeler(): BpmnModeler | null {
  return useContext(ModelerContext);
}
