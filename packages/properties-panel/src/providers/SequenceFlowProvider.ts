import type { PropertyProvider } from "../types.js";
import { ConditionSection } from "../sections/ConditionSection.js";

export const sequenceFlowProvider: PropertyProvider = {
  type: "bpmn:SequenceFlow",
  sections: [
    {
      id: "condition",
      label: "Condition",
      component: ConditionSection,
    },
  ],
};
