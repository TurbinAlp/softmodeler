import type { PropertyProvider } from "../types.js";
import { ImplementationSection } from "../sections/ImplementationSection.js";

export const serviceTaskProvider: PropertyProvider = {
  type: "bpmn:ServiceTask",
  sections: [
    {
      id: "implementation",
      label: "Implementation",
      component: ImplementationSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const implType = bo["flowable:class"]
          ? "class"
          : bo["flowable:expression"]
          ? "expression"
          : bo["flowable:delegateExpression"]
          ? "delegateExpression"
          : bo["flowable:type"]
          ? "type"
          : "";
        const implValue =
          bo["flowable:class"] ??
          bo["flowable:expression"] ??
          bo["flowable:delegateExpression"] ??
          bo["flowable:type"] ??
          "";
        const resultVariable = bo["flowable:resultVariableName"] ?? "";
        return [
          { label: "Implementation Type", value: implType },
          { label: "Value", value: implValue },
          { label: "Result Variable", value: resultVariable },
        ];
      },
      helpText:
        "The implementation defines how this service task is executed. Choose a Java class, expression, delegate expression, or Flowable type, and optionally capture the return value in a result variable.",
    },
  ],
};
