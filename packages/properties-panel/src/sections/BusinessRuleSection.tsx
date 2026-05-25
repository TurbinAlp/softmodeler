import * as React from "react";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface BusinessRuleSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const BusinessRuleSection: React.FC<BusinessRuleSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <PropertyInput
        label="Decision Ref"
        value={element.decisionRef ?? ""}
        placeholder="e.g. myDecisionTable"
        onCommit={(v) => onChange({ "flowable:decisionRef": v })}
      />
      <PropertyInput
        label="Result Variable"
        value={element.resultVariable ?? ""}
        placeholder="e.g. ruleResult"
        onCommit={(v) => onChange({ "flowable:resultVariable": v })}
      />
    </div>
  );
};
