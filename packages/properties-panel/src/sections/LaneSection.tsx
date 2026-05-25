import * as React from "react";
import type { ValidationIssue } from "@softmodeler/validators";

export interface LaneSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const LaneSection: React.FC<LaneSectionProps> = ({
  element,
  onChange,
}) => {
  const flowNodeRefs: any[] = element.flowNodeRefs ?? [];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label
          className="text-[11px] font-semibold uppercase tracking-[0.04em]"
          style={{ color: "#3D5A6C" }}
        >
          Elements in Lane
        </label>
        {flowNodeRefs.length > 0 ? (
          <div className="flex flex-col gap-1">
            {flowNodeRefs.map((node: any) => (
              <div
                key={node.id}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px]"
                style={{ background: "#F8F9FA", color: "#1A1A1A" }}
              >
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: "#5B7A8C" }}
                >
                  {(node.$type ?? "").replace("bpmn:", "")}
                </span>
                <span className="truncate">{node.name || node.id}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px]" style={{ color: "#8AA092" }}>
            No elements assigned to this lane.
          </p>
        )}
      </div>
    </div>
  );
};
