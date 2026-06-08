import * as React from "react";
import {
  ScrollArea,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@softmodeler/ui-kit";
import { Pencil, Info, AlertTriangle, X } from "lucide-react";
import type { ValidationIssue } from "@softmodeler/validators";
import { getProviders } from "./registry.js";
import type { PropertySection, SectionSummaryItem } from "./types.js";

import "./init.js";

export interface PropertiesPanelProps {
  element: any | null;
  onPropertyChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
  revision?: number;
}

function formatType(type: string): string {
  return type.replace("bpmn:", "").replace(/([a-z])([A-Z])/g, "$1 $2");
}

function defaultSummary(element: any, sectionId: string): SectionSummaryItem[] {
  if (sectionId === "general") {
    return [
      { label: "Model Id", value: element.id ?? "" },
      { label: "Name", value: element.name ?? "" },
      { label: "Documentation", value: element.documentation?.[0]?.text ?? "" },
    ];
  }
  return [];
}

function truncate(text: string, max = 32): string {
  if (!text) return "\u2039not set\u203A";
  return text.length > max ? text.slice(0, max) + "\u2026" : text;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  element,
  onPropertyChange,
  validationIssues = [],
}) => {
  const [editSection, setEditSection] = React.useState<PropertySection | null>(null);

  if (!element) {
    return (
      <div className="flex h-full items-center justify-center bg-white p-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-blue-faint">
            <Info size={18} className="text-slate-blue-soft" />
          </div>
          <p className="text-[13px] font-medium text-slate-blue">Select an element to view properties</p>
        </div>
      </div>
    );
  }

  const bo = element.businessObject ?? element;
  const elementType: string = element.type ?? bo.$type ?? "";
  const providers = getProviders(elementType);
  const sections: PropertySection[] = providers
    .flatMap((p) => p.sections)
    .filter((s) => !s.isVisible || s.isVisible(bo));
  const elementIssues = validationIssues.filter(
    (v) => v.elementId === (element.id ?? bo.id)
  );
  const typeName = formatType(elementType);

  return (
    <div className="flex h-full flex-col bg-white">
      {/* ── Header ── */}
      <div
        className="px-4 py-3"
        style={{
          background: "linear-gradient(135deg, var(--color-slate-blue) 0%, var(--color-slate-blue-soft) 100%)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="inline-block rounded bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90">
            {typeName}
          </span>
        </div>
        <p className="mt-1.5 text-[14px] font-medium text-white truncate">
          {bo.name || element.id || "Untitled"}
        </p>
      </div>

      {/* ── Summary sections ── */}
      <ScrollArea className="flex-1">
        <div className="py-1">
          {sections.map((section, sIdx) => {
            const summaryItems = section.getSummary
              ? section.getSummary(bo)
              : defaultSummary(bo, section.id);

            return (
              <div
                key={section.id}
                className={sIdx > 0 ? "border-t border-slate-blue-faint" : ""}
              >
                {/* Section header row */}
                <button
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 hover:bg-off-white transition-colors group"
                  onClick={() => setEditSection(section)}
                >
                  <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-blue">
                    {section.label}
                  </span>
                  <Pencil
                    size={13}
                    strokeWidth={1.5}
                    className="text-slate-blue-soft opacity-40 transition-all group-hover:opacity-100 group-hover:text-sage-green"
                  />
                </button>

                {/* Properties list */}
                <div className="px-4 pb-3">
                  {summaryItems.length > 0 ? (
                    <div className="flex flex-col gap-0.5">
                      {summaryItems.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-baseline justify-between gap-3 py-[3px]"
                        >
                          <span className="shrink-0 text-[11px] font-medium text-slate-blue">
                            {item.label}:
                          </span>
                          <span
                            className={`text-[12px] font-medium text-right truncate ${
                              item.value
                                ? "text-sm-black"
                                : "text-slate-blue/40 italic"
                            }`}
                          >
                            {truncate(item.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] italic text-slate-blue/40 py-[3px]">
                      Not configured
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Validation */}
          {elementIssues.length > 0 && (
            <div className="border-t border-slate-blue-faint px-4 py-3">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-amber-600 mb-2">
                Validation
              </p>
              <div className="flex flex-col gap-1.5">
                {elementIssues.map((issue, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50/60 px-2.5 py-2"
                  >
                    <AlertTriangle size={12} className="shrink-0 mt-0.5 text-amber-500" />
                    <p className="text-[11px] leading-snug text-amber-800">{issue.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* ── Edit Modal ── */}
      <Dialog
        open={editSection !== null}
        onOpenChange={(open) => { if (!open) setEditSection(null); }}
      >
        <DialogContent
          className="max-w-[720px] max-h-[85vh] overflow-hidden flex flex-col gap-0 p-0 rounded-xl border-0 shadow-2xl [&>button.absolute]:hidden"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          {/* Modal header */}
          <div
            className="px-6 py-4 flex items-start justify-between"
            style={{
              background: "linear-gradient(135deg, var(--color-slate-blue) 0%, var(--color-slate-blue-soft) 100%)",
            }}
          >
            <div>
              <DialogTitle className="text-[16px] font-semibold text-white">
                {typeName}
              </DialogTitle>
              <DialogDescription className="text-[12px] text-white/70 mt-0.5">
                {bo.name || element.id}
                {bo.name && element.id ? ` \u00b7 ${element.id}` : ""}
              </DialogDescription>
              {editSection && (
                <span className="mt-2 inline-block rounded bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90">
                  {editSection.label}
                </span>
              )}
            </div>
            <button
              className="rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              onClick={() => setEditSection(null)}
            >
              <X size={18} />
            </button>
          </div>

          {/* Modal body */}
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* Form area */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="sm-edit-form">
                {editSection && (
                  <editSection.component
                    element={bo}
                    onChange={onPropertyChange}
                    validationIssues={elementIssues}
                  />
                )}
              </div>
            </div>

            {/* Help sidebar */}
            {editSection?.helpText && (
              <div className="w-52 shrink-0 border-l border-slate-blue-faint bg-off-white p-4 overflow-y-auto">
                <div className="flex items-center gap-1.5 mb-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-blue">
                    <Info size={12} className="text-white" />
                  </div>
                </div>
                <p className="text-[11px] leading-[1.6] text-slate-blue">
                  {editSection.helpText}
                </p>
              </div>
            )}
          </div>

          {/* Modal footer */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-blue-faint px-6 py-3 bg-off-white">
            <Button
              variant="secondary"
              onClick={() => setEditSection(null)}
              className="px-5"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setEditSection(null)}
              className="px-5"
              style={{ background: "var(--color-slate-blue)", color: "#fff" }}
            >
              Finish
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
