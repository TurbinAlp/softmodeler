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
        getSummary: (el: any) => {
          const bo = el.businessObject ?? el;
          const loopChar = bo.loopCharacteristics;
          if (!loopChar) {
            return [{ label: "Loop Type", value: "None" }];
          }
          const isSequential = loopChar.isSequential;
          const loopType = isSequential ? "Sequential" : "Parallel";
          const collection = loopChar.loopDataInputRef?.name ?? loopChar.collection ?? "";
          return [
            { label: "Loop Type", value: loopType },
            { label: "Collection", value: collection },
          ];
        },
        helpText:
          "Multi-instance allows an activity to be executed multiple times, either sequentially or in parallel. Configure the collection variable, element variable, and completion condition to control iteration.",
      },
    ],
  })
);
