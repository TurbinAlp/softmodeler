import * as React from "react";
import { PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface TextAnnotationSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const TextAnnotationSection: React.FC<TextAnnotationSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <PropertyTextarea
        label="Text"
        value={element.text ?? ""}
        placeholder="Enter annotation text"
        rows={5}
        onCommit={(v) => onChange({ text: v })}
      />
    </div>
  );
};
