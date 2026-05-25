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
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-body font-medium text-sm-gray-700">
          Form Fields ({formProps.length})
        </span>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="secondary" size="sm" onClick={openAdd}>
              Add Field
            </Button>
          </DialogTrigger>
          <DialogContent
            className="max-h-[85vh] overflow-y-auto"
            onPointerDownOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle>
                {editIndex !== null ? "Edit Form Field" : "Add Form Field"}
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-3">
              <Input
                label="Field ID (variable name)"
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
              {draft.type === "date" && (
                <Input
                  label="Date Pattern"
                  value={draft.datePattern}
                  placeholder="e.g. dd-MM-yyyy"
                  onChange={(e) => updateDraft({ datePattern: e.target.value })}
                  onKeyDown={(e) => e.stopPropagation()}
                />
              )}
              <div className="flex items-center justify-between">
                <label className="text-body font-medium text-sm-gray-700">Required</label>
                <Switch
                  checked={draft.required}
                  onCheckedChange={(checked) =>
                    updateDraft({ required: checked === true })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-body font-medium text-sm-gray-700">Readable</label>
                <Switch
                  checked={draft.readable}
                  onCheckedChange={(checked) =>
                    updateDraft({ readable: checked === true })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-body font-medium text-sm-gray-700">Writable</label>
                <Switch
                  checked={draft.writable}
                  onCheckedChange={(checked) =>
                    updateDraft({ writable: checked === true })
                  }
                />
              </div>
              {draft.type === "enum" && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-body font-medium text-sm-gray-700">
                      Enum Values ({draft.enumValues.length})
                    </span>
                    <Button variant="secondary" size="sm" onClick={addEnumValue}>
                      Add Value
                    </Button>
                  </div>
                  {draft.enumValues.map((ev, idx) => (
                    <div key={idx} className="flex gap-1 items-center">
                      <Input
                        value={ev.id}
                        placeholder="ID"
                        className="flex-1"
                        onChange={(e) => updateEnumValue(idx, "id", e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                      />
                      <Input
                        value={ev.name}
                        placeholder="Label"
                        className="flex-1"
                        onChange={(e) => updateEnumValue(idx, "name", e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                      />
                      <button
                        className="text-micro text-red-500 hover:underline shrink-0 px-1"
                        onClick={() => removeEnumValue(idx)}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={!draft.id.trim()}>
                {editIndex !== null ? "Save" : "Add"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {formProps.length === 0 && (
        <p className="text-micro text-sm-gray-500">No form fields configured.</p>
      )}

      {formProps.map((field: any, index: number) => (
        <div
          key={index}
          className="flex items-center justify-between rounded-md border border-sm-gray-200 px-3 py-2"
        >
          <div className="flex flex-col min-w-0">
            <span className="text-body font-medium text-sm-gray-700 truncate">
              {field.name || field.id}
            </span>
            <span className="text-micro text-sm-gray-500">
              {field.type ?? "string"}
              {field.required === "true" && " \u00b7 required"}
              {field.id && ` \u00b7 ${field.id}`}
            </span>
          </div>
          <div className="flex gap-1 shrink-0">
            <Button variant="ghost" size="sm" onClick={() => openEdit(index)}>
              Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleRemove(index)}>
              Remove
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};
