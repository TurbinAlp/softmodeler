import * as React from "react";
import type { ValidationIssue } from "@softmodeler/validators";

export interface ValidationSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

const severityIcon: Record<string, string> = {
  error: "\u26D4",
  warning: "\u26A0",
  info: "\u2139",
};

const severityColor: Record<string, string> = {
  error: "text-red-600",
  warning: "text-amber-600",
  info: "text-slate-blue",
};

export const ValidationSection: React.FC<ValidationSectionProps> = ({
  validationIssues = [],
}) => {
  if (validationIssues.length === 0) {
    return (
      <p className="text-micro text-sm-gray-500">No validation issues.</p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {validationIssues.map((issue, index) => (
        <div
          key={`${issue.rule}-${index}`}
          className="flex items-start gap-2 rounded-md px-2 py-1"
        >
          <span
            className={`shrink-0 text-body ${severityColor[issue.severity] ?? "text-sm-gray-500"}`}
            aria-label={issue.severity}
          >
            {severityIcon[issue.severity] ?? ""}
          </span>
          <span className="text-micro text-sm-gray-700">{issue.message}</span>
        </div>
      ))}
    </div>
  );
};
