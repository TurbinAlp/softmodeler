import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface PoolSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const PoolSection: React.FC<PoolSectionProps> = ({
  element,
  onChange,
}) => {
  const processRef = element.processRef;

  return (
    <div className="flex flex-col gap-3">
      <PropertyInput
        label="Process ID"
        value={processRef?.id ?? ""}
        placeholder="e.g. Process_1"
        onCommit={(v) => onChange({ "__pool.processId": v })}
      />
      <PropertyInput
        label="Process Name"
        value={processRef?.name ?? ""}
        placeholder="e.g. Order Process"
        onCommit={(v) => onChange({ "__pool.processName": v })}
      />
      <div className="sm-switch-row">
        <label className="text-body font-medium text-sm-gray-700">
          Executable
        </label>
        <Switch
          checked={processRef?.isExecutable ?? false}
          onCheckedChange={(checked) =>
            onChange({ "__pool.isExecutable": checked === true })
          }
        />
      </div>
    </div>
  );
};
