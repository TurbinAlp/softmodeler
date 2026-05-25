import type { PropertyProvider } from "../types.js";
import { ScriptSection } from "../sections/ScriptSection.js";

export const scriptTaskProvider: PropertyProvider = {
  type: "bpmn:ScriptTask",
  sections: [
    {
      id: "script",
      label: "Script",
      component: ScriptSection,
    },
  ],
};
