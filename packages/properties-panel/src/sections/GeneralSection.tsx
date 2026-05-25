import * as React from "react";
import { PropertyInput, PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

/** Convert a display name to a valid BPMN ID (no spaces, no special chars at start) */
function nameToId(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .replace(/^([^a-zA-Z_])/, "_$1");
}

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
  const [idTouched, setIdTouched] = React.useState(false);
  const [liveId, setLiveId] = React.useState<string | null>(null);

  // Reset state when the selected element changes
  const elementId = element.id;
  React.useEffect(() => {
    setIdTouched(false);
    setLiveId(null);
  }, [elementId]);

  const handleNameType = (name: string) => {
    if (!idTouched) {
      setLiveId(nameToId(name));
    }
  };

  const handleNameCommit = (name: string) => {
    if (idTouched) {
      onChange({ name });
    } else {
      const autoId = nameToId(name);
      onChange(autoId ? { name, id: autoId } : { name });
      setLiveId(null);
    }
  };

  const handleIdCommit = (id: string) => {
    setIdTouched(true);
    setLiveId(null);
    onChange({ id });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="sm-field-grid">
        <div className="flex flex-col gap-1">
          <PropertyInput
            label="Name"
            value={element.name ?? ""}
            placeholder="Enter element name"
            onType={handleNameType}
            onCommit={handleNameCommit}
          />
          {nameError && <p className="sm-field-error">{nameError}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <PropertyInput
            label="Model ID"
            value={liveId ?? element.id ?? ""}
            placeholder="Enter element ID"
            onCommit={handleIdCommit}
          />
          {idError && <p className="sm-field-error">{idError}</p>}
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
