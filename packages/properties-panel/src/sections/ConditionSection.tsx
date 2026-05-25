import * as React from "react";
import { PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface ConditionSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const ConditionSection: React.FC<ConditionSectionProps> = ({
  element,
  onChange,
  validationIssues = [],
}) => {
  const conditionError = validationIssues.find(
    (v) => v.rule === "sequenceFlowCondition"
  )?.message;

  const conditionBody = element.conditionExpression?.body ?? "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <PropertyTextarea
          label="Condition Expression"
          value={conditionBody}
          placeholder="e.g. ${approved == true}"
          rows={5}
          onCommit={(v) => onChange({ "__conditionExpression": v })}
        />
        {conditionError && <p className="sm-field-error">{conditionError}</p>}
      </div>
    </div>
  );
};
