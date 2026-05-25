import FlowablePaletteProvider from './FlowablePaletteProvider.js';
import FlowableRenderer from './FlowableRenderer.js';

export { FlowablePaletteProvider, FlowableRenderer };
export type { PaletteEntry, BpmnElement, FlowableTaskType } from './types.js';

/**
 * bpmn-js module definition for Flowable palette extensions.
 *
 * Usage with bpmn-js:
 * ```ts
 * import flowablePaletteModule from '@softmodeler/palette-extensions';
 *
 * const modeler = new BpmnModeler({
 *   additionalModules: [flowablePaletteModule],
 * });
 * ```
 */
export default {
  __init__: ['flowablePaletteProvider', 'flowableRenderer'],
  flowablePaletteProvider: ['type', FlowablePaletteProvider],
  flowableRenderer: ['type', FlowableRenderer],
};
