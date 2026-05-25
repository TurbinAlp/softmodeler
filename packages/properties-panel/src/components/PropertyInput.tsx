import * as React from "react";
import { Input, Textarea } from "@softmodeler/ui-kit";
import type { InputProps } from "@softmodeler/ui-kit";
import type { TextareaProps } from "@softmodeler/ui-kit";

/**
 * Input that uses local state for typing and syncs to the model on blur.
 * This prevents bpmn-js canvas from stealing focus during updateProperties.
 */
export const PropertyInput = React.forwardRef<
  HTMLInputElement,
  InputProps & { onCommit?: (value: string) => void; onType?: (value: string) => void }
>(({ value: externalValue, onCommit, onType, onChange, onBlur, onKeyDown, ...props }, ref) => {
  const [localValue, setLocalValue] = React.useState(String(externalValue ?? ""));
  const [isFocused, setIsFocused] = React.useState(false);

  // Sync from external value when not focused (e.g. selecting different element)
  React.useEffect(() => {
    if (!isFocused) {
      setLocalValue(String(externalValue ?? ""));
    }
  }, [externalValue, isFocused]);

  return (
    <Input
      {...props}
      ref={ref}
      value={localValue}
      onFocus={() => setIsFocused(true)}
      onChange={(e) => {
        setLocalValue(e.target.value);
        onType?.(e.target.value);
      }}
      onBlur={(e) => {
        setIsFocused(false);
        if (localValue !== String(externalValue ?? "")) {
          onCommit?.(localValue);
        }
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          (e.target as HTMLInputElement).blur();
        }
        // Stop propagation so bpmn-js keyboard shortcuts don't fire
        e.stopPropagation();
        onKeyDown?.(e);
      }}
    />
  );
});
PropertyInput.displayName = "PropertyInput";

/**
 * Textarea that uses local state and syncs on blur.
 */
export const PropertyTextarea = React.forwardRef<
  HTMLTextAreaElement,
  TextareaProps & { onCommit?: (value: string) => void }
>(({ value: externalValue, onCommit, onChange, onBlur, onKeyDown, ...props }, ref) => {
  const [localValue, setLocalValue] = React.useState(String(externalValue ?? ""));
  const [isFocused, setIsFocused] = React.useState(false);

  React.useEffect(() => {
    if (!isFocused) {
      setLocalValue(String(externalValue ?? ""));
    }
  }, [externalValue, isFocused]);

  return (
    <Textarea
      {...props}
      ref={ref}
      value={localValue}
      onFocus={() => setIsFocused(true)}
      onChange={(e) => {
        setLocalValue(e.target.value);
      }}
      onBlur={(e) => {
        setIsFocused(false);
        if (localValue !== String(externalValue ?? "")) {
          onCommit?.(localValue);
        }
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        // Stop propagation so bpmn-js keyboard shortcuts don't fire
        e.stopPropagation();
        onKeyDown?.(e);
      }}
    />
  );
});
PropertyTextarea.displayName = "PropertyTextarea";
