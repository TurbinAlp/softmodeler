import type { PropertyProvider } from "../types.js";
import { TextAnnotationSection } from "../sections/TextAnnotationSection.js";

export const textAnnotationProvider: PropertyProvider = {
  type: "bpmn:TextAnnotation",
  sections: [
    {
      id: "textAnnotation",
      label: "Annotation",
      component: TextAnnotationSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const raw: string = bo.text ?? "";
        const text = raw.length > 80 ? raw.slice(0, 80) + "…" : raw;
        return [{ label: "Text", value: text }];
      },
      helpText:
        "Text annotations attach free-form notes to any element in the diagram. They are purely informational and have no effect on process execution.",
    },
  ],
};
