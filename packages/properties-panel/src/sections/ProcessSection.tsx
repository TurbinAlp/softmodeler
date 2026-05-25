import * as React from "react";
import { Input } from "@softmodeler/ui-kit";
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
      <Input
        label="Candidate Starter Users"
        value={element.candidateStarterUsers ?? ""}
        placeholder="Comma-separated user IDs"
        onChange={(e) => onChange({ candidateStarterUsers: e.target.value })}
      />
      <Input
        label="Candidate Starter Groups"
        value={element.candidateStarterGroups ?? ""}
        placeholder="Comma-separated group IDs"
        onChange={(e) => onChange({ candidateStarterGroups: e.target.value })}
      />
    </div>
  );
};
