import type { PropertyProvider } from "../types.js";
import { AssignmentSection } from "../sections/AssignmentSection.js";
import { FormFieldsSection } from "../sections/FormFieldsSection.js";

export const userTaskProvider: PropertyProvider = {
  type: "bpmn:UserTask",
  sections: [
    {
      id: "assignment",
      label: "Assignment",
      component: AssignmentSection,
    },
    {
      id: "formFields",
      label: "Form Fields",
      component: FormFieldsSection,
    },
  ],
};
