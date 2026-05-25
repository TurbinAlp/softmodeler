import type { PropertyProvider } from "../types.js";
import { ImplementationSection } from "../sections/ImplementationSection.js";

export const serviceTaskProvider: PropertyProvider = {
  type: "bpmn:ServiceTask",
  sections: [
    {
      id: "implementation",
      label: "Implementation",
      component: ImplementationSection,
    },
  ],
};
