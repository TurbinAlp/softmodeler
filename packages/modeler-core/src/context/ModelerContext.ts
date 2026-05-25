import { createContext } from 'react';
import type { BpmnModeler } from '../types.js';

/**
 * React context that carries the bpmn-js Modeler instance (or null when not yet initialised).
 * Provided by SoftModelerCanvas; consumed by the use* hooks.
 */
export const ModelerContext = createContext<BpmnModeler | null>(null);
