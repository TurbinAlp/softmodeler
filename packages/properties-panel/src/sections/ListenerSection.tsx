import * as React from "react";
import {
  Input,
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";

export interface ListenerSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

interface ListenerEntry {
  event: string;
  implementationType: "class" | "expression" | "delegateExpression";
  implementationValue: string;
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
    const newListener: ListenerEntry = {
      event: availableEvents[0] ?? "start",
      implementationType: "class",
      implementationValue: "",
    };
    onChange({
      __addListener: newListener,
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
      __updateListener: { index, field, value },
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-body font-medium text-sm-gray-700">
          {isTask ? "Task Listeners" : "Execution Listeners"}
        </span>
        <Button variant="secondary" size="sm" onClick={handleAdd}>
          Add
        </Button>
      </div>
      {listeners.length === 0 && (
        <p className="text-micro text-sm-gray-500">No listeners configured.</p>
      )}
      {listeners.map((listener: any, index: number) => (
        <div
          key={index}
          className="flex flex-col gap-2 rounded-md border border-sm-gray-200 p-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-micro font-medium text-sm-gray-700">
              Listener {index + 1}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRemove(index)}
            >
              Remove
            </Button>
          </div>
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
          <Input
            label="Class"
            value={listener.class ?? ""}
            placeholder="e.g. com.example.MyListener"
            onChange={(e) =>
              handleListenerChange(index, "class", e.target.value)
            }
          />
          <Input
            label="Expression"
            value={listener.expression ?? ""}
            placeholder="e.g. ${myBean.notify()}"
            onChange={(e) =>
              handleListenerChange(index, "expression", e.target.value)
            }
          />
          <Input
            label="Delegate Expression"
            value={listener.delegateExpression ?? ""}
            placeholder="e.g. ${myDelegate}"
            onChange={(e) =>
              handleListenerChange(
                index,
                "delegateExpression",
                e.target.value
              )
            }
          />
        </div>
      ))}
    </div>
  );
};
