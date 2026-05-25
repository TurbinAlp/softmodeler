import type { PropertyProvider } from "../types.js";
import { TextAnnotationSection } from "../sections/TextAnnotationSection.js";

export const textAnnotationProvider: PropertyProvider = {
  type: "bpmn:TextAnnotation",
  sections: [
    {
      id: "textAnnotation",
      label: "Annotation",
      component: TextAnnotationSection,
    },
  ],
};
