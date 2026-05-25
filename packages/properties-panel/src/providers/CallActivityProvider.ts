import type { PropertyProvider } from "../types.js";
import { CallActivitySection } from "../sections/CallActivitySection.js";

export const callActivityProvider: PropertyProvider = {
  type: "bpmn:CallActivity",
  sections: [
    {
      id: "callActivity",
      label: "Call Activity",
      component: CallActivitySection,
    },
  ],
};
