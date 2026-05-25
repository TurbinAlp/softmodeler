import type { PropertyProvider } from "../types.js";
import { ListenerSection } from "../sections/ListenerSection.js";

const listenerTypes = [
  "bpmn:UserTask",
  "bpmn:ServiceTask",
  "bpmn:ScriptTask",
  "bpmn:SendTask",
  "bpmn:ReceiveTask",
  "bpmn:BusinessRuleTask",
  "bpmn:ManualTask",
  "bpmn:CallActivity",
  "bpmn:SubProcess",
  "bpmn:StartEvent",
  "bpmn:EndEvent",
  "bpmn:IntermediateCatchEvent",
  "bpmn:IntermediateThrowEvent",
  "bpmn:BoundaryEvent",
  "bpmn:ExclusiveGateway",
  "bpmn:InclusiveGateway",
  "bpmn:ParallelGateway",
];

export const listenerProviders: PropertyProvider[] = listenerTypes.map(
  (type) => ({
    type,
    sections: [
      {
        id: "listeners",
        label: "Listeners",
        component: ListenerSection,
      },
    ],
  })
);
