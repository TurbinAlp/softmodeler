import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface CallActivitySectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

function getInParams(element: any): any[] {
  return element.extensionElements?.values?.filter(
    (ext: any) => ext.$type === "flowable:In"
  ) ?? [];
}

function getOutParams(element: any): any[] {
  return element.extensionElements?.values?.filter(
    (ext: any) => ext.$type === "flowable:Out"
  ) ?? [];
}

export const CallActivitySection: React.FC<CallActivitySectionProps> = ({
  element,
  onChange,
}) => {
  const inParams = getInParams(element);
  const outParams = getOutParams(element);

  return (
    <div className="flex flex-col gap-2">
      <PropertyInput
        label="Called Process Key"
        value={element.calledElement ?? ""}
        placeholder="e.g. subProcess01"
        onCommit={(v) => onChange({ calledElement: v })}
      />
      <PropertyInput
        label="Business Key"
        value={element.businessKey ?? ""}
        placeholder="e.g. ${execution.processBusinessKey}"
        onCommit={(v) => onChange({ "flowable:businessKey": v })}
      />
      <div className="flex items-center justify-between">
        <label className="text-body font-medium text-sm-gray-700">
          Inherit Business Key
        </label>
        <Switch
          checked={element.inheritBusinessKey ?? false}
          onCheckedChange={(checked) =>
            onChange({ "flowable:inheritBusinessKey": checked === true })
          }
        />
      </div>

      {/* In Parameters */}
      <div className="mt-2">
        <div className="flex items-center justify-between">
          <span className="text-body font-medium text-sm-gray-700">
            In Parameters ({inParams.length})
          </span>
          <button
            className="text-micro text-slate-blue hover:underline"
            onClick={() => onChange({ __addCallActivityIn: true })}
          >
            + Add
          </button>
        </div>
        {inParams.map((param: any, idx: number) => (
          <div key={idx} className="mt-1 flex gap-1 items-center">
            <PropertyInput
              value={param.source ?? param.sourceExpression ?? ""}
              placeholder="Source"
              className="flex-1"
              onCommit={(v) =>
                onChange({ __updateCallActivityIn: { index: idx, field: "source", value: v } })
              }
            />
            <span className="text-micro text-sm-gray-400">&rarr;</span>
            <PropertyInput
              value={param.target ?? ""}
              placeholder="Target"
              className="flex-1"
              onCommit={(v) =>
                onChange({ __updateCallActivityIn: { index: idx, field: "target", value: v } })
              }
            />
            <button
              className="text-micro text-red-500 hover:underline shrink-0"
              onClick={() => onChange({ __removeCallActivityIn: idx })}
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      {/* Out Parameters */}
      <div className="mt-2">
        <div className="flex items-center justify-between">
          <span className="text-body font-medium text-sm-gray-700">
            Out Parameters ({outParams.length})
          </span>
          <button
            className="text-micro text-slate-blue hover:underline"
            onClick={() => onChange({ __addCallActivityOut: true })}
          >
            + Add
          </button>
        </div>
        {outParams.map((param: any, idx: number) => (
          <div key={idx} className="mt-1 flex gap-1 items-center">
            <PropertyInput
              value={param.source ?? param.sourceExpression ?? ""}
              placeholder="Source"
              className="flex-1"
              onCommit={(v) =>
                onChange({ __updateCallActivityOut: { index: idx, field: "source", value: v } })
              }
            />
            <span className="text-micro text-sm-gray-400">&rarr;</span>
            <PropertyInput
              value={param.target ?? ""}
              placeholder="Target"
              className="flex-1"
              onCommit={(v) =>
                onChange({ __updateCallActivityOut: { index: idx, field: "target", value: v } })
              }
            />
            <button
              className="text-micro text-red-500 hover:underline shrink-0"
              onClick={() => onChange({ __removeCallActivityOut: idx })}
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
