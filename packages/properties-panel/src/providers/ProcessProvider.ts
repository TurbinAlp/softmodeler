import type { PropertyProvider } from "../types.js";
import { ProcessSection } from "../sections/ProcessSection.js";

export const processProvider: PropertyProvider = {
  type: "bpmn:Process",
  sections: [
    {
      id: "process",
      label: "Process",
      component: ProcessSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const isExecutable = bo.isExecutable != null ? String(bo.isExecutable) : "";
        const candidateStarterUsers = bo["flowable:candidateStarterUsers"] ?? "";
        const candidateStarterGroups = bo["flowable:candidateStarterGroups"] ?? "";
        const category = bo.category ?? "";
        return [
          { label: "Category", value: category },
          { label: "Executable", value: isExecutable },
          { label: "Candidate Starter Users", value: candidateStarterUsers },
          { label: "Candidate Starter Groups", value: candidateStarterGroups },
        ];
      },
      helpText:
        "Process-level properties control whether the process definition is executable by the engine and who is allowed to start new instances. Candidate starter users and groups restrict process instantiation.",
    },
  ],
};
