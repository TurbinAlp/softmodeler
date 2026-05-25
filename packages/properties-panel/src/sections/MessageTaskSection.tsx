import * as React from "react";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface MessageTaskSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const MessageTaskSection: React.FC<MessageTaskSectionProps> = ({
  element,
  onChange,
}) => {
  const messageRef = element.messageRef;
  return (
    <div className="flex flex-col gap-2">
      <PropertyInput
        label="Message Name"
        value={messageRef?.name ?? ""}
        placeholder="e.g. orderMessage"
        onCommit={(v) => onChange({ "__messageName": v })}
      />
    </div>
  );
};
