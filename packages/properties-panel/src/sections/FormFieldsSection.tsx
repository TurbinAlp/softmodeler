import * as React from "react";
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Switch,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
} from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";
import { Plus, Pencil, Trash2, GripVertical } from "lucide-react";

export interface FormFieldsSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

const FIELD_TYPES = [
  { value: "string", label: "String" },
  { value: "long", label: "Long (Integer)" },
  { value: "double", label: "Double (Decimal)" },
  { value: "boolean", label: "Boolean" },
  { value: "date", label: "Date" },
  { value: "enum", label: "Enum (Dropdown)" },
];

interface EnumValue {
  id: string;
  name: string;
}

interface FormFieldDraft {
  id: string;
  name: string;
  type: string;
  default: string;
  required: boolean;
  readable: boolean;
  writable: boolean;
  datePattern: string;
  enumValues: EnumValue[];
}

function emptyDraft(): FormFieldDraft {
  return {
    id: "",
    name: "",
    type: "string",
    default: "",
    required: false,
    readable: true,
    writable: true,
    datePattern: "",
    enumValues: [],
  };
}

function fieldToDraft(field: any): FormFieldDraft {
  return {
    id: field.id ?? "",
    name: field.name ?? "",
    type: field.type ?? "string",
    default: field.default ?? "",
    required: field.required === "true",
    readable: field.readable !== "false",
    writable: field.writable !== "false",
    datePattern: field.datePattern ?? "",
    enumValues: (field.values ?? []).map((v: any) => ({
      id: v.id ?? "",
      name: v.name ?? "",
    })),
  };
}

function getFormProperties(element: any): any[] {
  return (
    element.extensionElements?.values?.filter(
      (ext: any) => ext.$type === "flowable:FormProperty"
    ) ?? []
  );
}

const TYPE_COLORS: Record<string, string> = {
  string: "var(--color-slate-blue)",
  long: "#6B5B8C",
  double: "#5B7A6C",
  boolean: "#8C6B5B",
  date: "#5B6B8C",
  enum: "var(--color-sage-green)",
};

export const FormFieldsSection: React.FC<FormFieldsSectionProps> = ({
  element,
  onChange,
}) => {
  const formProps = getFormProperties(element);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editIndex, setEditIndex] = React.useState<number | null>(null);
  const [draft, setDraft] = React.useState<FormFieldDraft>(emptyDraft);

  const openAdd = () => {
    setEditIndex(null);
    setDraft(emptyDraft());
    setDialogOpen(true);
  };

  const openEdit = (index: number) => {
    setEditIndex(index);
    setDraft(fieldToDraft(formProps[index]));
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!draft.id.trim()) return;
    const payload = {
      id: draft.id.trim(),
      name: draft.name.trim(),
      type: draft.type,
      default: draft.default || undefined,
      required: draft.required ? "true" : "false",
      readable: draft.readable ? "true" : "false",
      writable: draft.writable ? "true" : "false",
      datePattern: draft.type === "date" ? draft.datePattern || undefined : undefined,
      enumValues: draft.type === "enum" ? draft.enumValues.filter((v) => v.id.trim()) : [],
    };
    if (editIndex !== null) {
      onChange({ __updateFormField: { index: editIndex, ...payload } });
    } else {
      onChange({ __addFormField: payload });
    }
    setDialogOpen(false);
  };

  const handleRemove = (index: number) => {
    onChange({ __removeFormField: index });
  };

  const updateDraft = (partial: Partial<FormFieldDraft>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
  };

  const addEnumValue = () => {
    updateDraft({ enumValues: [...draft.enumValues, { id: "", name: "" }] });
  };

  const updateEnumValue = (idx: number, field: "id" | "name", value: string) => {
    const updated = draft.enumValues.map((v, i) =>
      i === idx ? { ...v, [field]: value } : v
    );
    updateDraft({ enumValues: updated });
  };

  const removeEnumValue = (idx: number) => {
    updateDraft({ enumValues: draft.enumValues.filter((_, i) => i !== idx) });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-blue">
          Form Fields ({formProps.length})
        </span>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <button className="sm-add-btn" onClick={openAdd}>
              <Plus size={14} />
              Add Field
            </button>
          </DialogTrigger>
          <DialogContent
            className="max-w-[560px] max-h-[85vh] overflow-hidden flex flex-col gap-0 p-0 rounded-xl border-0 shadow-2xl [&>button.absolute]:hidden"
            onPointerDownOutside={(e) => e.preventDefault()}
          >
            {/* Dialog header */}
            <div
              className="px-6 py-4"
              style={{
                background: "linear-gradient(135deg, var(--color-sage-green) 0%, var(--color-sage-green-soft) 100%)",
              }}
            >
              <DialogHeader className="p-0">
                <DialogTitle className="text-[15px] font-semibold text-white">
                  {editIndex !== null ? "Edit Form Field" : "New Form Field"}
                </DialogTitle>
                <p className="text-[11px] text-white/70 mt-0.5">
                  {editIndex !== null
                    ? `Editing field "${draft.id || "untitled"}"`
                    : "Define a new form field for this task"}
                </p>
              </DialogHeader>
            </div>

            {/* Dialog body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="sm-edit-form">
                <div className="flex flex-col gap-4">
                  {/* ID + Label row */}
                  <div className="sm-field-grid">
                    <Input
                      label="Field ID"
                      value={draft.id}
                      placeholder="e.g. amount"
                      onChange={(e) => updateDraft({ id: e.target.value })}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                    <Input
                      label="Label"
                      value={draft.name}
                      placeholder="e.g. Total Amount"
                      onChange={(e) => updateDraft({ name: e.target.value })}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>

                  {/* Type + Default row */}
                  <div className="sm-field-grid">
                    <div className="flex flex-col gap-1">
                      <label className="text-body font-medium text-sm-gray-700">Type</label>
                      <Select
                        value={draft.type}
                        onValueChange={(value) => updateDraft({ type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FIELD_TYPES.map((ft) => (
                            <SelectItem key={ft.value} value={ft.value}>
                              {ft.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Input
                      label="Default Value"
                      value={draft.default}
                      placeholder="e.g. 0"
                      onChange={(e) => updateDraft({ default: e.target.value })}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>

                  {/* Date pattern */}
                  {draft.type === "date" && (
                    <Input
                      label="Date Pattern"
                      value={draft.datePattern}
                      placeholder="e.g. dd-MM-yyyy"
                      onChange={(e) => updateDraft({ datePattern: e.target.value })}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  )}

                  {/* Toggle row */}
                  <div className="flex gap-3">
                    <div className="sm-switch-row flex-1">
                      <label className="text-body font-medium text-sm-gray-700">Required</label>
                      <Switch
                        checked={draft.required}
                        onCheckedChange={(checked) =>
                          updateDraft({ required: checked === true })
                        }
                      />
                    </div>
                    <div className="sm-switch-row flex-1">
                      <label className="text-body font-medium text-sm-gray-700">Readable</label>
                      <Switch
                        checked={draft.readable}
                        onCheckedChange={(checked) =>
                          updateDraft({ readable: checked === true })
                        }
                      />
                    </div>
                    <div className="sm-switch-row flex-1">
                      <label className="text-body font-medium text-sm-gray-700">Writable</label>
                      <Switch
                        checked={draft.writable}
                        onCheckedChange={(checked) =>
                          updateDraft({ writable: checked === true })
                        }
                      />
                    </div>
                  </div>

                  {/* Enum values */}
                  {draft.type === "enum" && (
                    <div className="flex flex-col gap-3">
                      <hr className="sm-section-divider" />
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-blue">
                          Enum Values ({draft.enumValues.length})
                        </span>
                        <button className="sm-add-btn" onClick={addEnumValue}>
                          <Plus size={14} />
                          Add Value
                        </button>
                      </div>
                      {draft.enumValues.length === 0 && (
                        <div className="sm-empty-state">No enum values defined</div>
                      )}
                      {draft.enumValues.map((ev, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <div className="flex-1">
                            <Input
                              value={ev.id}
                              placeholder="Value ID"
                              onChange={(e) => updateEnumValue(idx, "id", e.target.value)}
                              onKeyDown={(e) => e.stopPropagation()}
                            />
                          </div>
                          <div className="flex-1">
                            <Input
                              value={ev.name}
                              placeholder="Display Label"
                              onChange={(e) => updateEnumValue(idx, "name", e.target.value)}
                              onKeyDown={(e) => e.stopPropagation()}
                            />
                          </div>
                          <button
                            className="sm-remove-btn"
                            onClick={() => removeEnumValue(idx)}
                            title="Remove value"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Dialog footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-blue-faint px-6 py-3 bg-off-white">
              <Button variant="secondary" onClick={() => setDialogOpen(false)} className="px-5">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!draft.id.trim()}
                className="px-5"
                style={{ background: "var(--color-sage-green)", color: "#fff" }}
              >
                {editIndex !== null ? "Save Changes" : "Add Field"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {formProps.length === 0 && (
        <div className="sm-empty-state">
          No form fields configured. Add fields to create a task form.
        </div>
      )}

      {formProps.map((field: any, index: number) => (
        <div key={index} className="sm-list-card">
          <div className="flex items-center gap-3">
            <GripVertical size={14} className="text-slate-blue-line shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium text-sm-black truncate">
                  {field.name || field.id}
                </span>
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white shrink-0"
                  style={{ background: TYPE_COLORS[field.type] ?? "var(--color-slate-blue-soft)" }}
                >
                  {field.type ?? "string"}
                </span>
                {field.required === "true" && (
                  <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700 shrink-0">
                    required
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-blue-soft mt-0.5 truncate">
                {field.id}
                {field.default ? ` \u00b7 default: ${field.default}` : ""}
              </p>
            </div>
            <div className="flex gap-1 shrink-0">
              <button
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-blue-soft hover:bg-slate-blue-faint transition-colors"
                onClick={() => openEdit(index)}
                title="Edit field"
              >
                <Pencil size={14} />
              </button>
              <button
                className="sm-remove-btn"
                onClick={() => handleRemove(index)}
                title="Remove field"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
