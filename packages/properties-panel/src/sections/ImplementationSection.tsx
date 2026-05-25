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

export interface ImplementationSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

type ImplType = "class" | "expression" | "delegateExpression" | "type";

function detectImplType(element: any): ImplType {
  if (element.class) return "class";
  if (element.expression) return "expression";
  if (element.delegateExpression) return "delegateExpression";
  if (element.type) return "type";
  return "class";
}

export const ImplementationSection: React.FC<ImplementationSectionProps> = ({
  element,
  onChange,
  validationIssues = [],
}) => {
  const [implType, setImplType] = React.useState<ImplType>(() =>
    detectImplType(element)
  );

  const implError = validationIssues.find(
    (v) => v.rule === "serviceTaskImpl"
  )?.message;

  const handleTypeChange = (value: string) => {
    const newType = value as ImplType;
    setImplType(newType);
    onChange({
      __implTypeChange: {
        newType,
        currentValue: element[implType] ?? "",
      },
    });
  };

  const labelMap: Record<ImplType, string> = {
    class: "Java Class",
    expression: "Expression",
    delegateExpression: "Delegate Expression",
    type: "Type",
  };

  const placeholderMap: Record<ImplType, string> = {
    class: "e.g. com.example.MyDelegate",
    expression: "e.g. ${myBean.execute()}",
    delegateExpression: "e.g. ${myDelegate}",
    type: "e.g. http, mail, camel",
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="sm-field-grid">
        <div className="flex flex-col gap-1">
          <label className="text-body font-medium text-sm-gray-700">
            Implementation Type
          </label>
          <Select value={implType} onValueChange={handleTypeChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="class">Java Class</SelectItem>
              <SelectItem value="expression">Expression</SelectItem>
              <SelectItem value="delegateExpression">
                Delegate Expression
              </SelectItem>
              <SelectItem value="type">Type</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <PropertyInput
          label="Result Variable"
          value={element.resultVariableName ?? ""}
          placeholder="Variable name for result"
          onCommit={(v) => onChange({ resultVariableName: v })}
        />
      </div>
      <div className="flex flex-col gap-1">
        <PropertyInput
          label={labelMap[implType]}
          value={element[implType] ?? ""}
          placeholder={placeholderMap[implType]}
          onCommit={(v) => onChange({ [implType]: v })}
        />
        {implError && <p className="sm-field-error">{implError}</p>}
      </div>
    </div>
  );
};
