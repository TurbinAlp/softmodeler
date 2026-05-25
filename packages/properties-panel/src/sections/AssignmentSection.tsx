import * as React from "react";
import { PropertyInput } from "../components/PropertyInput.js";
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
    <div className="flex flex-col gap-4">
      <div className="sm-field-grid">
        <div className="flex flex-col gap-1">
          <PropertyInput
            label="Assignee"
            value={element.assignee ?? ""}
            placeholder="e.g. ${initiator}"
            onCommit={(v) => onChange({ assignee: v })}
          />
          {assignmentError && <p className="sm-field-error">{assignmentError}</p>}
        </div>
        <PropertyInput
          label="Form Key"
          value={element.formKey ?? ""}
          placeholder="e.g. myForm"
          onCommit={(v) => onChange({ formKey: v })}
        />
      </div>
      <div className="sm-field-grid">
        <PropertyInput
          label="Candidate Users"
          value={element.candidateUsers ?? ""}
          placeholder="Comma-separated user IDs"
          onCommit={(v) => onChange({ candidateUsers: v })}
        />
        <PropertyInput
          label="Candidate Groups"
          value={element.candidateGroups ?? ""}
          placeholder="Comma-separated group IDs"
          onCommit={(v) => onChange({ candidateGroups: v })}
        />
      </div>
      <div className="sm-field-grid">
        <PropertyInput
          label="Due Date"
          value={element.dueDate ?? ""}
          placeholder="e.g. ${dueDate} or ISO date"
          onCommit={(v) => onChange({ dueDate: v })}
        />
        <PropertyInput
          label="Priority"
          type="number"
          value={element.priority ?? ""}
          placeholder="e.g. 50"
          onCommit={(v) => onChange({ priority: v })}
        />
      </div>
    </div>
  );
};
