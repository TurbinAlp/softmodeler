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
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const asyncBefore = bo["flowable:async"] ?? bo.asyncBefore ?? false;
        const asyncAfter = bo.asyncAfter ?? false;
        const exclusive = bo["flowable:exclusive"] ?? bo.exclusive ?? true;
        return [
          { label: "Async Before", value: String(asyncBefore) },
          { label: "Async After", value: String(asyncAfter) },
          { label: "Exclusive", value: String(exclusive) },
        ];
      },
      helpText:
        "Asynchronous continuations allow the engine to persist process state before or after an activity, enabling fault tolerance and distributed execution. Exclusive jobs prevent concurrent execution of the same process instance.",
    },
  ],
}));
