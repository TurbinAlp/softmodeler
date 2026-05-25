import * as React from "react";
import { Input } from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";

export interface AssignmentSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const AssignmentSection: React.FC<AssignmentSectionProps> = ({
  element,
  onChange,
  validationIssues = [],
}) => {
  const assignmentError = validationIssues.find(
    (v) => v.rule === "userTaskAssignment"
  )?.message;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <Input
          label="Assignee"
          value={element.assignee ?? ""}
          placeholder="e.g. ${initiator}"
          onChange={(e) => onChange({ assignee: e.target.value })}
        />
        {assignmentError && (
          <p className="text-micro text-slate-blue underline">
            {assignmentError}
          </p>
        )}
      </div>
      <Input
        label="Candidate Users"
        value={element.candidateUsers ?? ""}
        placeholder="Comma-separated user IDs"
        onChange={(e) => onChange({ candidateUsers: e.target.value })}
      />
      <Input
        label="Candidate Groups"
        value={element.candidateGroups ?? ""}
        placeholder="Comma-separated group IDs"
        onChange={(e) => onChange({ candidateGroups: e.target.value })}
      />
      <Input
        label="Form Key"
        value={element.formKey ?? ""}
        placeholder="e.g. myForm"
        onChange={(e) => onChange({ formKey: e.target.value })}
      />
      <Input
        label="Due Date"
        value={element.dueDate ?? ""}
        placeholder="e.g. ${dueDate} or ISO date"
        onChange={(e) => onChange({ dueDate: e.target.value })}
      />
      <Input
        label="Priority"
        type="number"
        value={element.priority ?? ""}
        placeholder="e.g. 50"
        onChange={(e) => onChange({ priority: e.target.value })}
      />
    </div>
  );
};
