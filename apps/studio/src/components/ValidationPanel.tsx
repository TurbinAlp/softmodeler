import { ScrollArea } from "@softmodeler/ui-kit";
import { useModeler } from "@softmodeler/modeler-core";
import { AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";
import type { ValidationIssue, ValidationSeverity } from "@softmodeler/validators";
import { useCallback } from "react";

const severityConfig: Record<ValidationSeverity, { icon: typeof AlertCircle; color: string; label: string }> = {
  error: { icon: AlertCircle, color: "text-red-500", label: "Error" },
  warning: { icon: AlertTriangle, color: "text-amber-500", label: "Warning" },
  info: { icon: Info, color: "text-blue-500", label: "Info" },
};

export function ValidationPanel() {
  const { validationIssues, toggleValidationPanel } = useEditorStore();
  const modeler = useModeler();

  const handleIssueClick = useCallback(
    (issue: ValidationIssue) => {
      if (!modeler) return;
      try {
        const elementRegistry = modeler.get("elementRegistry");
        const selection = modeler.get("selection");
        const canvas = modeler.get("canvas");
        const element = elementRegistry.get(issue.elementId);
        if (element) {
          selection.select(element);
          canvas.scrollToElement(element);
        }
      } catch {
        // Element may not exist in registry
      }
    },
    [modeler],
  );

  const errors = validationIssues.filter((i) => i.severity === "error");
  const warnings = validationIssues.filter((i) => i.severity === "warning");
  const infos = validationIssues.filter((i) => i.severity === "info");

  return (
    <div className="flex h-full flex-col border-t border-slate-blue-faint bg-white">
      <div className="flex items-center justify-between border-b border-slate-blue-faint px-3 py-2 shrink-0">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-slate-blue">Validation</h3>
          <div className="flex items-center gap-2 text-xs">
            {errors.length > 0 && (
              <span className="flex items-center gap-1 text-red-500">
                <AlertCircle size={12} /> {errors.length}
              </span>
            )}
            {warnings.length > 0 && (
              <span className="flex items-center gap-1 text-amber-500">
                <AlertTriangle size={12} /> {warnings.length}
              </span>
            )}
            {infos.length > 0 && (
              <span className="flex items-center gap-1 text-blue-500">
                <Info size={12} /> {infos.length}
              </span>
            )}
            {validationIssues.length === 0 && (
              <span className="text-sage-green">No issues</span>
            )}
          </div>
        </div>
        <button
          className="rounded p-1 text-slate-blue-soft hover:bg-slate-blue-faint transition-colors"
          onClick={toggleValidationPanel}
          aria-label="Close validation panel"
        >
          <X size={14} />
        </button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          {validationIssues.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-slate-blue-soft">
              No validation issues found.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {validationIssues.map((issue, idx) => {
                const config = severityConfig[issue.severity];
                const Icon = config.icon;
                return (
                  <li key={`${issue.elementId}-${issue.rule}-${idx}`}>
                    <button
                      className="flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-slate-blue-faint transition-colors"
                      onClick={() => handleIssueClick(issue)}
                    >
                      <Icon size={14} className={`mt-0.5 shrink-0 ${config.color}`} />
                      <div className="min-w-0 flex-1">
                        <span className="text-sm-black">{issue.message}</span>
                        <span className="ml-2 text-xs text-slate-blue-soft">
                          [{issue.elementId}]
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
