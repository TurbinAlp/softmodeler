import * as React from "react";
import { PropertyInput, PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface MailTaskSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

function getField(element: any, name: string): string {
  const fields = element.extensionElements?.values?.filter(
    (ext: any) => ext.$type === "flowable:Field"
  ) ?? [];
  const field = fields.find((f: any) => f.name === name);
  return field?.stringValue ?? field?.expression ?? field?.string ?? "";
}

export const MailTaskSection: React.FC<MailTaskSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="sm-field-grid">
        <PropertyInput
          label="To"
          value={getField(element, "to")}
          placeholder="e.g. user@example.com"
          onCommit={(v) => onChange({ "__flowableField.to": v })}
        />
        <PropertyInput
          label="From"
          value={getField(element, "from")}
          placeholder="e.g. noreply@example.com"
          onCommit={(v) => onChange({ "__flowableField.from": v })}
        />
      </div>
      <div className="sm-field-grid">
        <PropertyInput
          label="CC"
          value={getField(element, "cc")}
          placeholder="Comma-separated emails"
          onCommit={(v) => onChange({ "__flowableField.cc": v })}
        />
        <PropertyInput
          label="BCC"
          value={getField(element, "bcc")}
          placeholder="Comma-separated emails"
          onCommit={(v) => onChange({ "__flowableField.bcc": v })}
        />
      </div>
      <PropertyInput
        label="Subject"
        value={getField(element, "subject")}
        placeholder="e.g. Order ${orderId} confirmation"
        onCommit={(v) => onChange({ "__flowableField.subject": v })}
      />
      <PropertyTextarea
        label="Text Body"
        value={getField(element, "text")}
        placeholder="Plain text email body"
        rows={4}
        onCommit={(v) => onChange({ "__flowableField.text": v })}
      />
      <PropertyTextarea
        label="HTML Body"
        value={getField(element, "html")}
        placeholder="<html>...</html>"
        rows={6}
        className="font-mono text-[12px]"
        onCommit={(v) => onChange({ "__flowableField.html": v })}
      />
      <PropertyInput
        label="Charset"
        value={getField(element, "charset")}
        placeholder="e.g. UTF-8"
        onCommit={(v) => onChange({ "__flowableField.charset": v })}
      />
    </div>
  );
};
