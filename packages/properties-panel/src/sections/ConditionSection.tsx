import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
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

  // Check if this flow comes from a gateway that supports default flow
  const sourceRef = element.sourceRef ?? element.$parent?.sourceRef;
  const sourceType = sourceRef?.$type ?? "";
  const isFromGateway =
    sourceType === "bpmn:ExclusiveGateway" ||
    sourceType === "bpmn:InclusiveGateway";

  // Check if this flow is the default flow of its source gateway
  const isDefault = isFromGateway && sourceRef?.default?.id === element.id;

  return (
    <div className="flex flex-col gap-4">
      {isFromGateway && (
        <div className="sm-switch-row">
          <label className="text-body font-medium text-sm-gray-700">
            Default Flow
          </label>
          <Switch
            checked={isDefault}
            onCheckedChange={(checked) => {
              onChange({ "__setDefaultFlow": checked ? element.id : null });
            }}
          />
        </div>
      )}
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
