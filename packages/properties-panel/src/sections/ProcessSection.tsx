import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface ProcessSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-body font-medium text-sm-gray-700">
          Executable
        </label>
        <Switch
          checked={element.isExecutable ?? false}
          onCheckedChange={(checked) =>
            onChange({ isExecutable: checked === true })
          }
        />
      </div>
      <PropertyInput
        label="Candidate Starter Users"
        value={element.candidateStarterUsers ?? ""}
        placeholder="Comma-separated user IDs"
        onCommit={(v) => onChange({ "flowable:candidateStarterUsers": v })}
      />
      <PropertyInput
        label="Candidate Starter Groups"
        value={element.candidateStarterGroups ?? ""}
        placeholder="Comma-separated group IDs"
        onCommit={(v) => onChange({ "flowable:candidateStarterGroups": v })}
      />
      <PropertyInput
        label="History Time To Live"
        value={element.historyTimeToLive ?? ""}
        placeholder="e.g. P180D (180 days)"
        onCommit={(v) => onChange({ "flowable:historyTimeToLive": v })}
      />
    </div>
  );
};
