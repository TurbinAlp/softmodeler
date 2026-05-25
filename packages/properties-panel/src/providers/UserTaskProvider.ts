import type { PropertyProvider } from "../types.js";
import { AssignmentSection } from "../sections/AssignmentSection.js";
import { FormFieldsSection } from "../sections/FormFieldsSection.js";

function getFormFieldCount(el: any): number {
  return el.extensionElements?.values?.filter(
    (e: any) => e.$type === "flowable:FormProperty"
  )?.length ?? 0;
}

export const userTaskProvider: PropertyProvider = {
  type: "bpmn:UserTask",
  sections: [
    {
      id: "assignment",
      label: "Assignment",
      component: AssignmentSection,
      getSummary: (el: any) => [
        { label: "Assignee", value: el.assignee ?? "" },
        { label: "Candidate Users", value: el.candidateUsers ?? "" },
        { label: "Candidate Groups", value: el.candidateGroups ?? "" },
        { label: "Due Date", value: el.dueDate ?? "" },
        { label: "Priority", value: el.priority ?? "" },
        { label: "Form Key", value: el.formKey ?? "" },
      ],
      helpText:
        "The assignee is the user responsible for completing this task. Candidate users and groups define who can claim it. The due date sets a deadline, and priority indicates relative importance.",
    },
    {
      id: "formFields",
      label: "Form Fields",
      component: FormFieldsSection,
      getSummary: (el: any) => {
        const count = getFormFieldCount(el);
        return [{ label: "Fields", value: count > 0 ? `${count} field(s)` : "" }];
      },
      helpText:
        "Embedded form fields define the user interface for this task. Each field becomes a process variable that can be used in expressions and downstream tasks.",
    },
  ],
};
