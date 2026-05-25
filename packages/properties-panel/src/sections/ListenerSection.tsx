import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

export interface ListenerSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

const EXECUTION_EVENTS = ["start", "end", "take"];
const TASK_EVENTS = ["create", "assignment", "complete", "delete"];

function isTaskType(element: any): boolean {
  const type: string = element.$type ?? "";
  return type === "bpmn:UserTask";
}

function getListeners(element: any): any[] {
  return element.extensionElements?.values?.filter(
    (ext: any) =>
      ext.$type === "flowable:ExecutionListener" ||
      ext.$type === "flowable:TaskListener"
  ) ?? [];
}

function listenerSummary(listener: any): string {
  const impl = listener.class || listener.expression || listener.delegateExpression || "";
  const short = impl.length > 40 ? impl.slice(impl.lastIndexOf(".") + 1) : impl;
  return short || "not configured";
}

export const ListenerSection: React.FC<ListenerSectionProps> = ({
  element,
  onChange,
}) => {
  const listeners = getListeners(element);
  const isTask = isTaskType(element);
  const availableEvents = isTask ? TASK_EVENTS : EXECUTION_EVENTS;
  const [expanded, setExpanded] = React.useState<Record<number, boolean>>({});

  const toggle = (index: number) => {
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleAdd = () => {
    onChange({
      __addListener: {
        listenerType: isTask ? "flowable:TaskListener" : "flowable:ExecutionListener",
        event: availableEvents[0] ?? "start",
        class: "",
      },
    });
    // Auto-expand the new listener
    setExpanded((prev) => ({ ...prev, [listeners.length]: true }));
  };

  const handleRemove = (index: number) => {
    onChange({ __removeListenerIndex: index });
    setExpanded((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const handleListenerChange = (
    index: number,
    field: string,
    value: string
  ) => {
    onChange({
      __updateListener: { index, [field]: value },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-[#3D5A6C]">
          {isTask ? "Task Listeners" : "Execution Listeners"} ({listeners.length})
        </span>
        <button className="sm-add-btn" onClick={handleAdd}>
          <Plus size={14} />
          Add Listener
        </button>
      </div>

      {listeners.length === 0 && (
        <div className="sm-empty-state">No listeners configured</div>
      )}

      {listeners.map((listener: any, index: number) => {
        const isOpen = expanded[index] ?? false;
        return (
          <div key={index} className="sm-list-card !p-0 overflow-hidden">
            {/* Collapsible header */}
            <button
              type="button"
              className="flex w-full items-center gap-2 px-4 py-3 hover:bg-[#F8F9FA] transition-colors"
              onClick={() => toggle(index)}
            >
              {isOpen
                ? <ChevronDown size={14} className="shrink-0 text-[#5B7A8C]" />
                : <ChevronRight size={14} className="shrink-0 text-[#5B7A8C]" />
              }
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-semibold text-[#3D5A6C]">
                    Listener {index + 1}
                  </span>
                  <span className="inline-block rounded-full bg-[#E8EEF2] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3D5A6C]">
                    {listener.event ?? "start"}
                  </span>
                </div>
                {!isOpen && (
                  <p className="text-[11px] text-[#5B7A8C] mt-0.5 truncate">
                    {listenerSummary(listener)}
                  </p>
                )}
              </div>
              <button
                className="sm-remove-btn shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(index);
                }}
                title="Remove listener"
              >
                <Trash2 size={14} />
              </button>
            </button>

            {/* Collapsible body */}
            {isOpen && (
              <div className="border-t border-[#E8EEF2] px-4 py-4 flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-body font-medium text-sm-gray-700">
                    Event
                  </label>
                  <Select
                    value={listener.event ?? ""}
                    onValueChange={(value) =>
                      handleListenerChange(index, "event", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableEvents.map((evt) => (
                        <SelectItem key={evt} value={evt}>
                          {evt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <PropertyInput
                  label="Class"
                  value={listener.class ?? ""}
                  placeholder="e.g. com.example.MyListener"
                  onCommit={(v) =>
                    handleListenerChange(index, "class", v)
                  }
                />
                <div className="sm-field-grid">
                  <PropertyInput
                    label="Expression"
                    value={listener.expression ?? ""}
                    placeholder="e.g. ${myBean.notify()}"
                    onCommit={(v) =>
                      handleListenerChange(index, "expression", v)
                    }
                  />
                  <PropertyInput
                    label="Delegate Expression"
                    value={listener.delegateExpression ?? ""}
                    placeholder="e.g. ${myDelegate}"
                    onCommit={(v) =>
                      handleListenerChange(index, "delegateExpression", v)
                    }
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
