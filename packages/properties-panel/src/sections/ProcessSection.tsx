import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import { DurationInput } from "../components/DurationInput.js";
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
        label="Category"
        value={element.category ?? ""}
        placeholder="e.g. finance, hr, operations"
        onCommit={(v) => onChange({ "__processCategory": v })}
      />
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
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold uppercase tracking-[0.04em]" style={{ color: "var(--color-slate-blue)" }}>
          History Time To Live
        </label>
        <DurationInput
          value={element.historyTimeToLive ?? ""}
          onChange={(iso) => onChange({ "flowable:historyTimeToLive": iso })}
          units={["days"]}
        />
      </div>
    </div>
  );
};
