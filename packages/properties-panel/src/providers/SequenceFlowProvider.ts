import type { PropertyProvider } from "../types.js";
import { ConditionSection } from "../sections/ConditionSection.js";

export const sequenceFlowProvider: PropertyProvider = {
  type: "bpmn:SequenceFlow",
  sections: [
    {
      id: "condition",
      label: "Condition",
      component: ConditionSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const conditionExpr: string =
          bo.conditionExpression?.body ?? bo.conditionExpression ?? "";
        const truncated =
          conditionExpr.length > 80
            ? conditionExpr.slice(0, 80) + "…"
            : conditionExpr;
        return [{ label: "Condition Expression", value: truncated }];
      },
      helpText:
        "A condition expression on a sequence flow determines whether this path is taken at runtime. Expressions are written using UEL (Unified Expression Language) and can reference process variables.",
    },
  ],
};
