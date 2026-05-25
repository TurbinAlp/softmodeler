import * as React from "react";
import { Textarea } from "@softmodeler/ui-kit";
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
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <Textarea
          label="Condition Expression"
          value={conditionBody}
          placeholder="e.g. ${approved == true}"
          rows={4}
          onChange={(e) =>
            onChange({ "conditionExpression.body": e.target.value })
          }
        />
        {conditionError && (
          <p className="text-micro text-slate-blue underline">
            {conditionError}
          </p>
        )}
      </div>
    </div>
  );
};
