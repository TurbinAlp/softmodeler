import type { PropertyProvider } from "../types.js";
import { EventDefinitionSection } from "../sections/EventDefinitionSection.js";

const eventTypes = [
  "bpmn:StartEvent",
  "bpmn:EndEvent",
  "bpmn:IntermediateCatchEvent",
  "bpmn:IntermediateThrowEvent",
  "bpmn:BoundaryEvent",
];

export const eventDefinitionProviders: PropertyProvider[] = eventTypes.map(
  (type) => ({
    type,
    sections: [
      {
        id: "eventDefinition",
        label: "Event Definition",
        component: EventDefinitionSection,
      },
    ],
  })
);
