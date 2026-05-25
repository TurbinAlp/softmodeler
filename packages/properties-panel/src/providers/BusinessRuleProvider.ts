import type { PropertyProvider } from "../types.js";
import { BusinessRuleSection } from "../sections/BusinessRuleSection.js";

export const businessRuleProvider: PropertyProvider = {
  type: "bpmn:BusinessRuleTask",
  sections: [
    {
      id: "businessRule",
      label: "Business Rule",
      component: BusinessRuleSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const decisionRef = bo["flowable:decisionRef"] ?? "";
        const resultVariable = bo["flowable:decisionRefResultVariable"] ?? "";
        return [
          { label: "Decision Ref", value: decisionRef },
          { label: "Result Variable", value: resultVariable },
        ];
      },
      helpText:
        "A business rule task evaluates a DMN decision table referenced by key. The outcome is stored in the specified result variable and can be used in subsequent process steps.",
    },
  ],
};
