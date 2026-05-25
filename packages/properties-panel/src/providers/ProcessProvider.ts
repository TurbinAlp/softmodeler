import type { PropertyProvider } from "../types.js";
import { ProcessSection } from "../sections/ProcessSection.js";

export const processProvider: PropertyProvider = {
  type: "bpmn:Process",
  sections: [
    {
      id: "process",
      label: "Process",
      component: ProcessSection,
    },
  ],
};
