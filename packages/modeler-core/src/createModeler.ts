import Modeler from 'bpmn-js/lib/Modeler';
import { flowableModdleDescriptor } from '@softmodeler/flowable-moddle';
import { flowableRendererModule } from './renderer/FlowableRenderer.js';
import type { BpmnModeler } from './types.js';

/**
 * Creates a new bpmn-js Modeler instance pre-configured with
 * Flowable moddle extensions and the custom renderer.
 */
export function createModeler(container: HTMLElement): BpmnModeler {
  return new Modeler({
    container,
    moddleExtensions: {
      flowable: flowableModdleDescriptor,
    },
    additionalModules: [
      flowableRendererModule,
    ],
  });
}
