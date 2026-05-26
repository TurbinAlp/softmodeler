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
        const calledElementType = bo["flowable:calledElementType"] ?? bo.calledElementType ?? "key";
        const businessKey = bo["flowable:businessKey"] ?? bo.businessKey ?? "";
        const processInstanceName = bo["flowable:processInstanceName"] ?? bo.processInstanceName ?? "";
        const inheritVars = bo["flowable:inheritVariables"] ?? bo.inheritVariables;
        const sameDeployment = bo["flowable:sameDeployment"] ?? bo.sameDeployment;
        return [
          { label: "Called Element", value: calledElement },
          { label: "Type", value: calledElementType },
          { label: "Business Key", value: businessKey },
          { label: "Instance Name", value: processInstanceName },
          { label: "Inherit Variables", value: inheritVars != null ? String(inheritVars) : "" },
          { label: "Same Deployment", value: sameDeployment != null ? String(sameDeployment) : "" },
        ];
      },
      helpText:
        "A Call Activity invokes another process definition at runtime. Specify the called element by process key or ID. Use in/out parameters to pass variables between parent and child processes, or enable 'Pass All Variables' to forward everything automatically.",
    },
  ],
};
