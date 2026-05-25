import type { PropertyProvider } from "../types.js";
import { MultiInstanceSection } from "../sections/MultiInstanceSection.js";

const miTypes = [
  "bpmn:UserTask",
  "bpmn:ServiceTask",
  "bpmn:ScriptTask",
  "bpmn:SendTask",
  "bpmn:ReceiveTask",
  "bpmn:BusinessRuleTask",
  "bpmn:ManualTask",
  "bpmn:CallActivity",
  "bpmn:SubProcess",
];

export const multiInstanceProviders: PropertyProvider[] = miTypes.map(
  (type) => ({
    type,
    sections: [
      {
        id: "multiInstance",
        label: "Multi Instance",
        component: MultiInstanceSection,
      },
    ],
  })
);
