import * as React from "react";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface CamelTaskSectionProps {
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

export const CamelTaskSection: React.FC<CamelTaskSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <PropertyInput
        label="Camel Endpoint URI"
        value={getField(element, "camelContext")}
        placeholder="e.g. direct:startRoute"
        onCommit={(v) =>
          onChange({ "__flowableField.camelContext": v })
        }
      />
    </div>
  );
};
