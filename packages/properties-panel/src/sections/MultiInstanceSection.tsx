import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface MultiInstanceSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

type MiType = "none" | "sequential" | "parallel";

function detectMiType(element: any): MiType {
  const mi = element.loopCharacteristics;
  if (!mi) return "none";
  return mi.isSequential ? "sequential" : "parallel";
}

export const MultiInstanceSection: React.FC<MultiInstanceSectionProps> = ({
  element,
  onChange,
}) => {
  const miType = detectMiType(element);
  const mi = element.loopCharacteristics;

  const handleTypeChange = (value: string) => {
    onChange({ __multiInstanceType: value });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-body font-medium text-sm-gray-700">
          Loop Type
        </label>
        <Select value={miType} onValueChange={handleTypeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="sequential">Sequential</SelectItem>
            <SelectItem value="parallel">Parallel</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {miType !== "none" && (
        <div className="sm-field-grid">
          <PropertyInput
            label="Collection"
            value={mi?.collection ?? ""}
            placeholder="e.g. ${myCollection}"
            onCommit={(v) =>
              onChange({ "__loopCharacteristics.collection": v })
            }
          />
          <PropertyInput
            label="Element Variable"
            value={mi?.elementVariable ?? ""}
            placeholder="e.g. item"
            onCommit={(v) =>
              onChange({ "__loopCharacteristics.elementVariable": v })
            }
          />
          <div className="sm-field-full">
            <PropertyInput
              label="Completion Condition"
              value={mi?.completionCondition?.body ?? ""}
              placeholder="e.g. ${nrOfCompletedInstances/nrOfInstances >= 0.5}"
              onCommit={(v) =>
                onChange({ "__loopCharacteristics.completionCondition": v })
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};
