import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";
import { Plus, Trash2, ArrowRight, ChevronDown } from "lucide-react";

export interface CallActivitySectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

function getInParams(element: any): any[] {
  return (
    element.extensionElements?.values?.filter(
      (ext: any) => ext.$type === "flowable:In" && ext.variables !== "all"
    ) ?? []
  );
}

function getOutParams(element: any): any[] {
  return (
    element.extensionElements?.values?.filter(
      (ext: any) => ext.$type === "flowable:Out" && ext.variables !== "all"
    ) ?? []
  );
}

function hasAllVariables(element: any, type: "flowable:In" | "flowable:Out"): boolean {
  return (
    element.extensionElements?.values?.some(
      (ext: any) => ext.$type === type && ext.variables === "all"
    ) ?? false
  );
}

/** Styled select wrapper */
function FieldSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-blue">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-md border border-slate-blue-line bg-white px-3 py-[7px] pr-8 text-[13px] text-sm-black outline-none transition-colors hover:border-slate-blue-soft focus:border-slate-blue focus:ring-1 focus:ring-slate-blue/20"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-blue-soft"
        />
      </div>
    </div>
  );
}

/** Section heading with optional action */
function SectionHeading({
  title,
  count,
  action,
}: {
  title: string;
  count?: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-blue">
          {title}
        </span>
        {count != null && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-blue-faint px-1.5 text-[10px] font-semibold text-slate-blue">
            {count}
          </span>
        )}
      </div>
      {action}
    </div>
  );
}

/** Single parameter mapping row */
function ParamRow({
  source,
  target,
  onSourceChange,
  onTargetChange,
  onRemove,
}: {
  source: string;
  target: string;
  onSourceChange: (v: string) => void;
  onTargetChange: (v: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="group flex items-center gap-2 rounded-lg border border-slate-blue-faint bg-slate-blue-surface px-3 py-2 transition-colors hover:border-slate-blue-line">
      <div className="flex-1">
        <PropertyInput
          value={source}
          placeholder="Source"
          onCommit={onSourceChange}
        />
      </div>
      <ArrowRight size={14} className="shrink-0 text-slate-blue-soft" />
      <div className="flex-1">
        <PropertyInput
          value={target}
          placeholder="Target"
          onCommit={onTargetChange}
        />
      </div>
      <button
        className="sm-remove-btn opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={onRemove}
        title="Remove"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export const CallActivitySection: React.FC<CallActivitySectionProps> = ({
  element,
  onChange,
}) => {
  const inParams = getInParams(element);
  const outParams = getOutParams(element);
  const calledElementType = element.calledElementType ?? "key";
  const passAllIn = hasAllVariables(element, "flowable:In");
  const passAllOut = hasAllVariables(element, "flowable:Out");

  return (
    <div className="flex flex-col gap-4">
      {/* ── Reference Configuration ── */}
      <div className="rounded-lg border border-slate-blue-faint bg-off-white p-3 flex flex-col gap-3">
        <FieldSelect
          label="Called Element Type"
          value={calledElementType}
          options={[
            { value: "key", label: "Process Definition Key" },
            { value: "id", label: "Process Definition ID" },
          ]}
          onChange={(v) => onChange({ "flowable:calledElementType": v })}
        />
        <PropertyInput
          label="Called Element"
          value={element.calledElement ?? ""}
          placeholder={
            calledElementType === "key"
              ? "e.g. mySubProcess"
              : "e.g. mySubProcess:1:1234"
          }
          onCommit={(v) => onChange({ calledElement: v })}
        />
        <PropertyInput
          label="Process Instance Name"
          value={element.processInstanceName ?? ""}
          placeholder="e.g. ${execution.processInstanceId}"
          onCommit={(v) => onChange({ "flowable:processInstanceName": v })}
        />
      </div>

      {/* ── Business Key & Options ── */}
      <div className="rounded-lg border border-slate-blue-faint bg-off-white p-3 flex flex-col gap-3">
        <PropertyInput
          label="Business Key"
          value={element.businessKey ?? ""}
          placeholder="e.g. ${execution.processBusinessKey}"
          onCommit={(v) => onChange({ "flowable:businessKey": v })}
        />
        <div className="flex flex-col gap-2 mt-1">
          <div className="sm-switch-row">
            <label className="text-body font-medium text-sm-gray-700">
              Inherit Business Key
            </label>
            <Switch
              checked={element.inheritBusinessKey ?? false}
              onCheckedChange={(c) =>
                onChange({ "flowable:inheritBusinessKey": c === true })
              }
            />
          </div>
          <div className="sm-switch-row">
            <label className="text-body font-medium text-sm-gray-700">
              Inherit Variables
            </label>
            <Switch
              checked={element.inheritVariables ?? false}
              onCheckedChange={(c) =>
                onChange({ "flowable:inheritVariables": c === true })
              }
            />
          </div>
          <div className="sm-switch-row">
            <label className="text-body font-medium text-sm-gray-700">
              Same Deployment
            </label>
            <Switch
              checked={element.sameDeployment ?? false}
              onCheckedChange={(c) =>
                onChange({ "flowable:sameDeployment": c === true })
              }
            />
          </div>
          <div className="sm-switch-row">
            <label className="text-body font-medium text-sm-gray-700">
              Fallback to Default Tenant
            </label>
            <Switch
              checked={element.fallbackToDefaultTenant ?? false}
              onCheckedChange={(c) =>
                onChange({ "flowable:fallbackToDefaultTenant": c === true })
              }
            />
          </div>
        </div>
      </div>

      <hr className="sm-section-divider" />

      {/* ── In Parameters ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading
          title="In Parameters"
          count={inParams.length}
          action={
            <button
              className="sm-add-btn"
              onClick={() => onChange({ __addCallActivityIn: true })}
            >
              <Plus size={14} />
              Add
            </button>
          }
        />
        <div className="sm-switch-row">
          <label className="text-body font-medium text-sm-gray-700">
            Pass All Variables
          </label>
          <Switch
            checked={passAllIn}
            onCheckedChange={(c) =>
              onChange({ "__callActivityAllVarsIn": c === true })
            }
          />
        </div>
        {!passAllIn && inParams.length === 0 && (
          <div className="sm-empty-state">No in parameters configured</div>
        )}
        {!passAllIn &&
          inParams.map((param: any, idx: number) => (
            <ParamRow
              key={idx}
              source={param.source ?? param.sourceExpression ?? ""}
              target={param.target ?? ""}
              onSourceChange={(v) =>
                onChange({
                  __updateCallActivityIn: {
                    index: idx,
                    field: "source",
                    value: v,
                  },
                })
              }
              onTargetChange={(v) =>
                onChange({
                  __updateCallActivityIn: {
                    index: idx,
                    field: "target",
                    value: v,
                  },
                })
              }
              onRemove={() => onChange({ __removeCallActivityIn: idx })}
            />
          ))}
      </div>

      <hr className="sm-section-divider" />

      {/* ── Out Parameters ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading
          title="Out Parameters"
          count={outParams.length}
          action={
            <button
              className="sm-add-btn"
              onClick={() => onChange({ __addCallActivityOut: true })}
            >
              <Plus size={14} />
              Add
            </button>
          }
        />
        <div className="sm-switch-row">
          <label className="text-body font-medium text-sm-gray-700">
            Pass All Variables
          </label>
          <Switch
            checked={passAllOut}
            onCheckedChange={(c) =>
              onChange({ "__callActivityAllVarsOut": c === true })
            }
          />
        </div>
        {!passAllOut && outParams.length === 0 && (
          <div className="sm-empty-state">No out parameters configured</div>
        )}
        {!passAllOut &&
          outParams.map((param: any, idx: number) => (
            <ParamRow
              key={idx}
              source={param.source ?? param.sourceExpression ?? ""}
              target={param.target ?? ""}
              onSourceChange={(v) =>
                onChange({
                  __updateCallActivityOut: {
                    index: idx,
                    field: "source",
                    value: v,
                  },
                })
              }
              onTargetChange={(v) =>
                onChange({
                  __updateCallActivityOut: {
                    index: idx,
                    field: "target",
                    value: v,
                  },
                })
              }
              onRemove={() => onChange({ __removeCallActivityOut: idx })}
            />
          ))}
      </div>
    </div>
  );
};
