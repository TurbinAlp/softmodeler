import flowableDmnJson from "./flowable-dmn.json" with { type: "json" };

/**
 * The Flowable DMN moddle descriptor (namespace http://flowable.org/dmn).
 * Compatible with dmn-moddle's ModdleDescriptor format.
 *
 * Flowable's DMN serialisation is standard OMG DMN 1.3; the Flowable engine
 * does not require namespaced extension elements the way Flowable BPMN does,
 * so `types` starts empty. Add Flowable-specific DMN extension types here (and
 * mirror them in ./types.ts) when a concrete feature needs them.
 */
export const flowableDmnModdleDescriptor = flowableDmnJson;
