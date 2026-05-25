import * as React from "react";
import { Input, Textarea } from "@softmodeler/ui-kit";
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
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <Input
          label="ID"
          value={element.id ?? ""}
          readOnly
          className="bg-sm-gray-50"
        />
        {idError && (
          <p className="text-micro text-slate-blue underline">{idError}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Input
          label="Name"
          value={element.name ?? ""}
          placeholder="Enter element name"
          onChange={(e) => onChange({ name: e.target.value })}
        />
        {nameError && (
          <p className="text-micro text-slate-blue underline">{nameError}</p>
        )}
      </div>
      <Textarea
        label="Documentation"
        value={element.documentation?.[0]?.text ?? ""}
        placeholder="Enter documentation"
        rows={3}
        onChange={(e) =>
          onChange({
            "documentation": e.target.value,
          })
        }
      />
    </div>
  );
};
