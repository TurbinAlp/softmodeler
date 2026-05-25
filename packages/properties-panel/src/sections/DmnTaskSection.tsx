import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface DmnTaskSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

function getField(element: any, name: string): string {
  const fields = element.extensionElements?.values?.filter(
    (ext: any) => ext.$type === "flowable:Field"
  ) ?? [];
  const field = fields.find((f: any) => f.name === name);
  return field?.stringValue ?? field?.expression ?? field?.string ?? "";
}

export const DmnTaskSection: React.FC<DmnTaskSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <PropertyInput
        label="Decision Table Reference Key"
        value={getField(element, "decisionTableReferenceKey")}
        placeholder="e.g. myDecisionTable"
        onCommit={(v) =>
          onChange({ "__flowableField.decisionTableReferenceKey": v })
        }
      />
      <PropertyInput
        label="Decision Table Version"
        value={getField(element, "decisionTableReferenceVersion")}
        placeholder="e.g. 1 (latest if empty)"
        onCommit={(v) =>
          onChange({ "__flowableField.decisionTableReferenceVersion": v })
        }
      />
      <PropertyInput
        label="Output Variable"
        value={getField(element, "decisionTaskOutputVariable")}
        placeholder="e.g. dmnResult"
        onCommit={(v) =>
          onChange({ "__flowableField.decisionTaskOutputVariable": v })
        }
      />
      <PropertyInput
        label="Tenant ID"
        value={getField(element, "decisionTaskTenantId")}
        placeholder="e.g. ${tenantId}"
        onCommit={(v) =>
          onChange({ "__flowableField.decisionTaskTenantId": v })
        }
      />
      <div className="flex items-center justify-between">
        <label className="text-body font-medium text-sm-gray-700">
          Throw Error on No Hits
        </label>
        <Switch
          checked={getField(element, "decisionTaskThrowErrorOnNoHits") === "true"}
          onCheckedChange={(checked) =>
            onChange({
              "__flowableField.decisionTaskThrowErrorOnNoHits": String(checked === true),
            })
          }
        />
      </div>
    </div>
  );
};
