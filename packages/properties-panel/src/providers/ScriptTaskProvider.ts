import type { PropertyProvider } from "../types.js";
import { ScriptSection } from "../sections/ScriptSection.js";

export const scriptTaskProvider: PropertyProvider = {
  type: "bpmn:ScriptTask",
  sections: [
    {
      id: "script",
      label: "Script",
      component: ScriptSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const format = bo.scriptFormat ?? "";
        const raw: string = bo.script ?? "";
        const script = raw.length > 80 ? raw.slice(0, 80) + "…" : raw;
        return [
          { label: "Script Format", value: format },
          { label: "Script", value: script },
        ];
      },
      helpText:
        "The script task executes a script written in the specified language (e.g. Groovy, JavaScript). The script body can access and manipulate process variables directly.",
    },
  ],
};
