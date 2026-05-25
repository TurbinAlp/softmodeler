import type { PropertyProvider } from "../types.js";
import { AsyncSection } from "../sections/AsyncSection.js";

const asyncTypes = [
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

export const asyncProviders: PropertyProvider[] = asyncTypes.map((type) => ({
  type,
  sections: [
    {
      id: "async",
      label: "Asynchronous",
      component: AsyncSection,
    },
  ],
}));
