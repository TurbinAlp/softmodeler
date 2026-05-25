import * as React from "react";
import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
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
    <div className="flex flex-col gap-2">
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
        <>
          <Input
            label="Collection"
            value={mi?.collection ?? ""}
            placeholder="e.g. ${myCollection}"
            onChange={(e) =>
              onChange({ "loopCharacteristics.collection": e.target.value })
            }
          />
          <Input
            label="Element Variable"
            value={mi?.elementVariable ?? ""}
            placeholder="e.g. item"
            onChange={(e) =>
              onChange({
                "loopCharacteristics.elementVariable": e.target.value,
              })
            }
          />
          <Input
            label="Completion Condition"
            value={mi?.completionCondition?.body ?? ""}
            placeholder="e.g. ${nrOfCompletedInstances/nrOfInstances >= 0.5}"
            onChange={(e) =>
              onChange({
                "loopCharacteristics.completionCondition": e.target.value,
              })
            }
          />
        </>
      )}
    </div>
  );
};
