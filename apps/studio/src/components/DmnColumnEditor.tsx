import * as React from "react";
import { ChevronDown, X, Trash2, Plus } from "lucide-react";
import {
  useDmnModeler,
  getColumns,
  editInputColumn,
  editOutputColumn,
  sanitizeNumeric,
  type InputColumn,
  type OutputColumn,
} from "@softmodeler/dmn-core";

const TYPES: { value: string; label: string }[] = [
  { value: "string", label: "String" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Boolean" },
  { value: "date", label: "Date" },
  { value: "collection", label: "Collection" },
];

/** Allowed-values editing only applies to these scalar types. */
const ALLOWS_VALUES = new Set(["string", "number", "date"]);

type Editing = { kind: "input" | "output"; index: number };

/**
 * Single-click on a decision-table column header opens a branded "Edit input /
 * Edit output" modal (label, variable name, variable type), instead of dmn-js's
 * double-click inline editor. Writes through dmn-core's column helpers.
 */
export function DmnColumnEditor() {
  const modeler = useDmnModeler();
  const [editing, setEditing] = React.useState<Editing | null>(null);

  React.useEffect(() => {
    if (!modeler) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest) return;
      // Let dmn-js handle the add-column "+" buttons.
      if (target.closest(".action-icon, .add-input, .add-output")) return;
      const th = target.closest(
        ".dmn-decision-table-container th.input-cell, .dmn-decision-table-container th.output-cell",
      ) as HTMLElement | null;
      if (!th || th.classList.contains("create-inputs")) return;
      const headerRow = th.closest("tr");
      if (!headerRow) return;
      const isInput = th.classList.contains("input-cell");
      const selector = isInput ? "th.input-cell" : "th.output-cell";
      const index = Array.from(headerRow.querySelectorAll(selector)).indexOf(th);
      if (index < 0) return;
      setEditing({ kind: isInput ? "input" : "output", index });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [modeler]);

  if (!modeler || !editing) return null;

  const cols = getColumns(modeler);
  const current =
    editing.kind === "input" ? cols.inputs[editing.index] : cols.outputs[editing.index];
  if (!current) return null;

  return (
    <EditColumnDialog
      kind={editing.kind}
      label={current.label}
      variable={editing.kind === "input" ? (current as InputColumn).variable : (current as OutputColumn).name}
      typeRef={current.typeRef}
      allowedValues={current.allowedValues}
      onClose={() => setEditing(null)}
      onSaveAction={(values) => {
        if (editing.kind === "input") {
          editInputColumn(modeler, editing.index, {
            label: values.label,
            variable: values.variable,
            typeRef: values.typeRef,
            allowedValues: values.allowedValues,
          });
        } else {
          editOutputColumn(modeler, editing.index, {
            label: values.label,
            name: values.variable,
            typeRef: values.typeRef,
            allowedValues: values.allowedValues,
          });
        }
        setEditing(null);
      }}
    />
  );
}

function EditColumnDialog({
  kind,
  label,
  variable,
  typeRef,
  allowedValues,
  onClose,
  onSaveAction,
}: {
  kind: "input" | "output";
  label: string;
  variable: string;
  typeRef: string;
  allowedValues: string[];
  onClose: () => void;
  onSaveAction: (values: { label: string; variable: string; typeRef: string; allowedValues: string[] }) => void;
}) {
  const [draftLabel, setDraftLabel] = React.useState(label);
  const [draftVariable, setDraftVariable] = React.useState(variable);
  const [draftType, setDraftType] = React.useState(typeRef || "string");
  const [draftAllowed, setDraftAllowed] = React.useState<string[]>(allowedValues);

  const canSave = draftVariable.trim().length > 0;
  const showAllowed = ALLOWS_VALUES.has(draftType);

  const setValueAt = (i: number, val: string) => setDraftAllowed((a) => a.map((x, j) => (j === i ? val : x)));
  const removeValueAt = (i: number) => setDraftAllowed((a) => a.filter((_, j) => j !== i));
  const addValue = () => setDraftAllowed((a) => [...a, ""]);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(26, 26, 26, 0.4)", backdropFilter: "blur(2px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex w-full max-w-[480px] flex-col overflow-hidden rounded-2xl bg-white"
        style={{
          boxShadow:
            "0 1px 2px color-mix(in srgb, var(--color-slate-blue) 4%, transparent), 0 20px 48px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)",
          animation: "sm-dialog-enter 0.2s ease-out",
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-md p-1.5 text-slate-blue-soft transition-colors hover:bg-slate-blue-faint"
        >
          <X size={16} />
        </button>

        <div className="px-7 pt-6 pb-2">
          <h1 className="text-[16px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
            {kind === "input" ? "Edit input" : "Edit output"}
          </h1>
        </div>

        <div className="flex flex-col gap-4 px-7 py-3">
          <Field label="Label">
            <input
              type="text"
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value)}
              placeholder="Optional label"
              className="w-full rounded-lg border border-slate-blue-line bg-white px-3.5 py-2.5 text-[13px] text-sm-black outline-none focus:border-sage-green"
            />
          </Field>
          <Field label="Variable name" required>
            <input
              type="text"
              value={draftVariable}
              onChange={(e) => setDraftVariable(e.target.value)}
              placeholder="e.g. amount"
              className="w-full rounded-lg border border-slate-blue-line bg-white px-3.5 py-2.5 text-[13px] text-sm-black outline-none focus:border-sage-green"
              autoFocus
            />
          </Field>
          <Field label="Variable type" required>
            <div className="relative">
              <select
                value={draftType}
                onChange={(e) => setDraftType(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-blue-line bg-white px-3.5 py-2.5 text-[13px] text-sm-black outline-none focus:border-sage-green"
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-blue-muted" />
            </div>
          </Field>

          {showAllowed && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em]" style={{ color: "var(--color-slate-blue)" }}>
                Allowed values (optional)
              </span>
              {draftAllowed.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode={draftType === "number" ? "decimal" : undefined}
                    value={v}
                    onChange={(e) => setValueAt(i, draftType === "number" ? sanitizeNumeric(e.target.value) : e.target.value)}
                    placeholder="value"
                    className="flex-1 rounded-lg border border-slate-blue-line bg-white px-3.5 py-2.5 text-[13px] text-sm-black outline-none focus:border-sage-green"
                  />
                  <button
                    onClick={() => removeValueAt(i)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-blue-soft transition-colors hover:bg-status-error-faint hover:text-status-error"
                    title="Remove value"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button
                onClick={addValue}
                className="flex w-fit items-center gap-1.5 text-[12.5px] font-semibold transition-colors"
                style={{ color: "var(--color-sage-green)" }}
              >
                <Plus size={15} /> Add value
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-7 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-5 py-2 text-[13px] font-semibold transition-colors"
            style={{ color: "var(--color-slate-blue-soft)", border: "1.5px solid var(--color-slate-blue-line)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-slate-blue-surface)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            Cancel
          </button>
          <button
            disabled={!canSave}
            onClick={() =>
              onSaveAction({
                label: draftLabel.trim(),
                variable: draftVariable.trim(),
                typeRef: draftType,
                allowedValues: showAllowed ? draftAllowed.map((v) => v.trim()).filter(Boolean) : [],
              })
            }
            className="rounded-lg px-6 py-2 text-[13px] font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: "var(--color-sage-green)" }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 85%, black)";
            }}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-sage-green)")}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.05em]" style={{ color: "var(--color-slate-blue)" }}>
        {label}
        {required && <span className="ml-0.5" style={{ color: "var(--color-status-error)" }}>*</span>}
      </span>
      {children}
    </label>
  );
}
