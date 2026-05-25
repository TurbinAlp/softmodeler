import type { PropertyProvider } from "../types.js";
import { AssignmentSection } from "../sections/AssignmentSection.js";

export const userTaskProvider: PropertyProvider = {
  type: "bpmn:UserTask",
  sections: [
    {
      id: "assignment",
      label: "Assignment",
      component: AssignmentSection,
    },
  ],
};
