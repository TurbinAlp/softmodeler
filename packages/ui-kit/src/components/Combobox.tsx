import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "../lib/cn.js";

export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
}

const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(
  (
    {
      options,
      value,
      onValueChange,
      placeholder = "Select option...",
      searchPlaceholder = "Search...",
      emptyMessage = "No option found.",
      className,
      disabled,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");

    const filtered = options.filter((option) =>
      option.label.toLowerCase().includes(search.toLowerCase())
    );

    const selectedLabel = options.find((o) => o.value === value)?.label;

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger asChild>
          <button
            ref={ref}
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              "flex h-9 w-full items-center justify-between rounded-md border border-sm-gray-200 bg-white px-3 text-body text-sm-black focus:outline-none focus:ring-2 focus:ring-slate-blue focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50",
              className
            )}
          >
            <span className={cn(!selectedLabel && "text-sm-gray-500")}>
              {selectedLabel ?? placeholder}
            </span>
            <ChevronsUpDown
              className="ml-2 h-4 w-4 shrink-0 opacity-50"
              strokeWidth={1.5}
            />
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            className="z-50 w-[var(--radix-popover-trigger-width)] rounded-md border border-sm-gray-200 bg-white p-1 shadow-md"
            sideOffset={4}
            align="start"
          >
            <input
              className="mb-1 h-8 w-full rounded-sm border-0 bg-sm-gray-50 px-2 text-body outline-none placeholder:text-sm-gray-500"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="max-h-60 overflow-y-auto">
              {filtered.length === 0 && (
                <p className="px-2 py-1.5 text-body text-sm-gray-500">
                  {emptyMessage}
                </p>
              )}
              {filtered.map((option) => (
                <button
                  key={option.value}
                  className={cn(
                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-body outline-none hover:bg-sm-gray-50",
                    value === option.value && "bg-slate-blue-faint"
                  )}
                  onClick={() => {
                    onValueChange?.(
                      option.value === value ? "" : option.value
                    );
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {value === option.value && (
                      <Check className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </span>
                  {option.label}
                </button>
              ))}
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  }
);
Combobox.displayName = "Combobox";

export { Combobox };
