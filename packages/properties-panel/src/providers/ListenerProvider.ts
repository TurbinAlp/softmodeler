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
        getSummary: (el: any) => {
          const bo = el.businessObject ?? el;
          const ext = bo.extensionElements?.values ?? [];
          const count = ext.filter(
            (e: any) =>
              e.$type === "flowable:ExecutionListener" ||
              e.$type === "flowable:TaskListener"
          ).length;
          return [
            { label: "Listeners", value: count > 0 ? `${count} listener(s)` : "" },
          ];
        },
        helpText:
          "Execution and task listeners let you hook into lifecycle events of an element — such as start, end, or assignment — to run custom logic like notifications, auditing, or variable manipulation.",
      },
    ],
  })
);
