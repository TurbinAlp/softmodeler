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
import { Plus, Trash2 } from "lucide-react";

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

export const ListenerSection: React.FC<ListenerSectionProps> = ({
  element,
  onChange,
}) => {
  const listeners = getListeners(element);
  const isTask = isTaskType(element);
  const availableEvents = isTask ? TASK_EVENTS : EXECUTION_EVENTS;

  const handleAdd = () => {
    onChange({
      __addListener: {
        listenerType: isTask ? "flowable:TaskListener" : "flowable:ExecutionListener",
        event: availableEvents[0] ?? "start",
        class: "",
      },
    });
  };

  const handleRemove = (index: number) => {
    onChange({ __removeListenerIndex: index });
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

      {listeners.map((listener: any, index: number) => (
        <div key={index} className="sm-list-card">
          <div className="sm-list-card-header">
            <span className="text-[12px] font-semibold text-[#3D5A6C]">
              Listener {index + 1}
            </span>
            <button
              className="sm-remove-btn"
              onClick={() => handleRemove(index)}
              title="Remove listener"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="flex flex-col gap-3">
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
        </div>
      ))}
    </div>
  );
};
