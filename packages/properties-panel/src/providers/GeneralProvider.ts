import type { PropertyProvider } from "../types.js";
import { GeneralSection } from "../sections/GeneralSection.js";

/**
 * General properties (ID, name, documentation) apply to all BPMN element types.
 */
const generalTypes = [
  "bpmn:Task",
  "bpmn:UserTask",
  "bpmn:ServiceTask",
  "bpmn:ScriptTask",
  "bpmn:SendTask",
  "bpmn:ReceiveTask",
  "bpmn:BusinessRuleTask",
  "bpmn:ManualTask",
  "bpmn:CallActivity",
  "bpmn:SubProcess",
  "bpmn:ExclusiveGateway",
  "bpmn:InclusiveGateway",
  "bpmn:ParallelGateway",
  "bpmn:EventBasedGateway",
  "bpmn:ComplexGateway",
  "bpmn:StartEvent",
  "bpmn:EndEvent",
  "bpmn:IntermediateCatchEvent",
  "bpmn:IntermediateThrowEvent",
  "bpmn:BoundaryEvent",
  "bpmn:SequenceFlow",
  "bpmn:Process",
  "bpmn:Participant",
  "bpmn:Lane",
  "bpmn:DataObjectReference",
  "bpmn:DataStoreReference",
  "bpmn:TextAnnotation",
  "bpmn:Group",
];

export const generalProviders: PropertyProvider[] = generalTypes.map(
  (type) => ({
    type,
    sections: [
      {
        id: "general",
        label: "General",
        component: GeneralSection,
        getSummary: (el: any) => [
          { label: "Model Id", value: el.id ?? "" },
          { label: "Name", value: el.name ?? "" },
          { label: "Documentation", value: el.documentation?.[0]?.text ?? "" },
        ],
        helpText:
          "The model id, name and documentation properties are used to uniquely identify the element, give it a user-friendly name and add a free-form description.",
      },
    ],
  })
);
