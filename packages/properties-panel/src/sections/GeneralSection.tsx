import * as React from "react";
import { PropertyInput, PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface GeneralSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const GeneralSection: React.FC<GeneralSectionProps> = ({
  element,
  onChange,
  validationIssues = [],
}) => {
  const idError = validationIssues.find((v) => v.rule === "id")?.message;
  const nameError = validationIssues.find((v) => v.rule === "missingName")?.message;

  return (
    <div className="flex flex-col gap-4">
      <div className="sm-field-grid">
        <div className="flex flex-col gap-1">
          <PropertyInput
            label="Model ID"
            value={element.id ?? ""}
            placeholder="Enter element ID"
            onCommit={(v) => onChange({ id: v })}
          />
          {idError && <p className="sm-field-error">{idError}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <PropertyInput
            label="Name"
            value={element.name ?? ""}
            placeholder="Enter element name"
            onCommit={(v) => onChange({ name: v })}
          />
          {nameError && <p className="sm-field-error">{nameError}</p>}
        </div>
      </div>
      <PropertyTextarea
        label="Documentation"
        value={element.documentation?.[0]?.text ?? ""}
        placeholder="Add a description for this element..."
        rows={4}
        onCommit={(v) => onChange({ "__documentation": v })}
      />
    </div>
  );
};
