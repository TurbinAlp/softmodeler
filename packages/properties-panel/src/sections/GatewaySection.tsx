import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";

export interface GatewaySectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const GatewaySection: React.FC<GatewaySectionProps> = ({
  element,
  onChange,
  validationIssues = [],
}) => {
  const outgoing: any[] = element.outgoing ?? [];
  const defaultFlowError = validationIssues.find(
    (v) => v.rule === "gatewayDefaultFlow"
  )?.message;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <label className="text-body font-medium text-sm-gray-700">
          Default Flow
        </label>
        <Select
          value={element.default?.id ?? ""}
          onValueChange={(value) => onChange({ default: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select default flow" />
          </SelectTrigger>
          <SelectContent>
            {outgoing.map((flow: any) => (
              <SelectItem key={flow.id} value={flow.id}>
                {flow.name || flow.id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {defaultFlowError && (
          <p className="text-micro text-slate-blue underline">
            {defaultFlowError}
          </p>
        )}
      </div>
    </div>
  );
};
