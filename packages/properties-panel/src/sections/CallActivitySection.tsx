import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";
import { Plus, Trash2, ArrowRight } from "lucide-react";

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
    <div className="flex flex-col gap-4">
      <div className="sm-field-grid">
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
      </div>
      <div className="sm-switch-row">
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

      <hr className="sm-section-divider" />

      {/* In Parameters */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#3D5A6C]">
            In Parameters ({inParams.length})
          </span>
          <button
            className="sm-add-btn"
            onClick={() => onChange({ __addCallActivityIn: true })}
          >
            <Plus size={14} />
            Add
          </button>
        </div>
        {inParams.length === 0 && (
          <div className="sm-empty-state">No in parameters configured</div>
        )}
        {inParams.map((param: any, idx: number) => (
          <div key={idx} className="flex gap-2 items-center">
            <div className="flex-1">
              <PropertyInput
                value={param.source ?? param.sourceExpression ?? ""}
                placeholder="Source variable"
                onCommit={(v) =>
                  onChange({ __updateCallActivityIn: { index: idx, field: "source", value: v } })
                }
              />
            </div>
            <ArrowRight size={14} className="shrink-0 text-[#5B7A8C]" />
            <div className="flex-1">
              <PropertyInput
                value={param.target ?? ""}
                placeholder="Target variable"
                onCommit={(v) =>
                  onChange({ __updateCallActivityIn: { index: idx, field: "target", value: v } })
                }
              />
            </div>
            <button
              className="sm-remove-btn"
              onClick={() => onChange({ __removeCallActivityIn: idx })}
              title="Remove parameter"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <hr className="sm-section-divider" />

      {/* Out Parameters */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#3D5A6C]">
            Out Parameters ({outParams.length})
          </span>
          <button
            className="sm-add-btn"
            onClick={() => onChange({ __addCallActivityOut: true })}
          >
            <Plus size={14} />
            Add
          </button>
        </div>
        {outParams.length === 0 && (
          <div className="sm-empty-state">No out parameters configured</div>
        )}
        {outParams.map((param: any, idx: number) => (
          <div key={idx} className="flex gap-2 items-center">
            <div className="flex-1">
              <PropertyInput
                value={param.source ?? param.sourceExpression ?? ""}
                placeholder="Source variable"
                onCommit={(v) =>
                  onChange({ __updateCallActivityOut: { index: idx, field: "source", value: v } })
                }
              />
            </div>
            <ArrowRight size={14} className="shrink-0 text-[#5B7A8C]" />
            <div className="flex-1">
              <PropertyInput
                value={param.target ?? ""}
                placeholder="Target variable"
                onCommit={(v) =>
                  onChange({ __updateCallActivityOut: { index: idx, field: "target", value: v } })
                }
              />
            </div>
            <button
              className="sm-remove-btn"
              onClick={() => onChange({ __removeCallActivityOut: idx })}
              title="Remove parameter"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
