import type { PropertyProvider } from "../types.js";
import { BusinessRuleSection } from "../sections/BusinessRuleSection.js";

export const businessRuleProvider: PropertyProvider = {
  type: "bpmn:BusinessRuleTask",
  sections: [
    {
      id: "businessRule",
      label: "Business Rule",
      component: BusinessRuleSection,
    },
  ],
};
