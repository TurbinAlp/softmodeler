import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import { PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface ScriptSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const ScriptSection: React.FC<ScriptSectionProps> = ({
  element,
  onChange,
  validationIssues = [],
}) => {
  const formatError = validationIssues.find(
    (v) => v.rule === "scriptTaskFormat"
  )?.message;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-body font-medium text-sm-gray-700">
          Script Format
        </label>
        <Select
          value={element.scriptFormat ?? ""}
          onValueChange={(value) => onChange({ scriptFormat: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="groovy">Groovy</SelectItem>
            <SelectItem value="javascript">JavaScript</SelectItem>
            <SelectItem value="python">Python</SelectItem>
          </SelectContent>
        </Select>
        {formatError && <p className="sm-field-error">{formatError}</p>}
      </div>
      <PropertyTextarea
        label="Script"
        value={element.script ?? ""}
        placeholder="Enter script body..."
        rows={10}
        className="font-mono text-[12px]"
        onCommit={(v) => onChange({ script: v })}
      />
    </div>
  );
};
