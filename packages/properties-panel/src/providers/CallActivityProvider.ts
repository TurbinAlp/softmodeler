import type { PropertyProvider } from "../types.js";
import { CallActivitySection } from "../sections/CallActivitySection.js";

export const callActivityProvider: PropertyProvider = {
  type: "bpmn:CallActivity",
  sections: [
    {
      id: "callActivity",
      label: "Call Activity",
      component: CallActivitySection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const calledElement = bo.calledElement ?? "";
        const businessKey = bo["flowable:businessKey"] ?? "";
        return [
          { label: "Called Element", value: calledElement },
          { label: "Business Key", value: businessKey },
        ];
      },
      helpText:
        "A call activity invokes another process definition as a sub-process. The called element references the process definition key, and the business key links the parent and child process instances.",
    },
  ],
};
