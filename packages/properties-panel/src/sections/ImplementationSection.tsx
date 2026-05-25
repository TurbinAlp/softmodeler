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
    // Clear all implementation fields and set the new one
    onChange({
      class: undefined,
      expression: undefined,
      delegateExpression: undefined,
      type: undefined,
      [newType]: element[implType] ?? "",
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
    <div className="flex flex-col gap-2">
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
      <div className="flex flex-col gap-1">
        <Input
          label={labelMap[implType]}
          value={element[implType] ?? ""}
          placeholder={placeholderMap[implType]}
          onChange={(e) => onChange({ [implType]: e.target.value })}
        />
        {implError && (
          <p className="text-micro text-slate-blue underline">{implError}</p>
        )}
      </div>
      <Input
        label="Result Variable"
        value={element.resultVariableName ?? ""}
        placeholder="Variable name for result"
        onChange={(e) => onChange({ resultVariableName: e.target.value })}
      />
    </div>
  );
};
