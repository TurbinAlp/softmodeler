import type { PropertyProvider } from "../types.js";
import { PoolSection } from "../sections/PoolSection.js";

export const poolProvider: PropertyProvider = {
  type: "bpmn:Participant",
  sections: [
    {
      id: "pool",
      label: "Pool",
      component: PoolSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const processRef = bo.processRef;
        return [
          { label: "Process ID", value: processRef?.id ?? "" },
          { label: "Process Name", value: processRef?.name ?? "" },
          { label: "Executable", value: processRef?.isExecutable != null ? String(processRef.isExecutable) : "" },
        ];
      },
      helpText:
        "A pool represents a participant in a collaboration. It contains a process with its own ID, name and executability setting.",
    },
  ],
};
