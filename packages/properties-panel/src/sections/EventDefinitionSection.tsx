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

export interface EventDefinitionSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

function getEventDefinition(element: any): any | null {
  const defs = element.eventDefinitions ?? element.businessObject?.eventDefinitions;
  return defs?.[0] ?? null;
}

function getEventDefType(def: any): string | null {
  return def?.$type ?? null;
}

const TimerFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = ({
  def,
  onChange,
}) => {
  const timeDate = def?.timeDate?.body ?? "";
  const timeDuration = def?.timeDuration?.body ?? "";
  const timeCycle = def?.timeCycle?.body ?? "";

  // Detect which timer type is active
  let timerType = "none";
  if (timeDate) timerType = "timeDate";
  else if (timeDuration) timerType = "timeDuration";
  else if (timeCycle) timerType = "timeCycle";

  return (
    <>
      <div className="flex flex-col gap-1">
        <label className="text-body font-medium text-sm-gray-700">Timer Type</label>
        <Select
          value={timerType}
          onValueChange={(value) => {
            onChange({
              __timerType: value,
            });
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select timer type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="timeDate">Date</SelectItem>
            <SelectItem value="timeDuration">Duration</SelectItem>
            <SelectItem value="timeCycle">Cycle</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {timerType === "timeDate" && (
        <PropertyInput
          label="Time Date"
          value={timeDate}
          placeholder="e.g. 2026-01-01T00:00:00Z"
          onCommit={(v) => onChange({ "__eventDef.timeDate": v })}
        />
      )}
      {timerType === "timeDuration" && (
        <PropertyInput
          label="Duration"
          value={timeDuration}
          placeholder="e.g. PT5M (5 minutes)"
          onCommit={(v) => onChange({ "__eventDef.timeDuration": v })}
        />
      )}
      {timerType === "timeCycle" && (
        <PropertyInput
          label="Cycle"
          value={timeCycle}
          placeholder="e.g. R3/PT10M or 0 0/5 * * * ?"
          onCommit={(v) => onChange({ "__eventDef.timeCycle": v })}
        />
      )}
    </>
  );
};

const MessageFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = ({
  def,
  onChange,
}) => (
  <>
    <PropertyInput
      label="Message Name"
      value={def?.messageRef?.name ?? ""}
      placeholder="e.g. orderReceived"
      onCommit={(v) => onChange({ "__eventDef.messageName": v })}
    />
  </>
);

const SignalFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = ({
  def,
  onChange,
}) => (
  <>
    <PropertyInput
      label="Signal Name"
      value={def?.signalRef?.name ?? ""}
      placeholder="e.g. alertSignal"
      onCommit={(v) => onChange({ "__eventDef.signalName": v })}
    />
  </>
);

const ErrorFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = ({
  def,
  onChange,
}) => (
  <>
    <PropertyInput
      label="Error Code"
      value={def?.errorRef?.errorCode ?? def?.errorCode ?? ""}
      placeholder="e.g. ERR_001"
      onCommit={(v) => onChange({ "__eventDef.errorCode": v })}
    />
    <PropertyInput
      label="Error Message"
      value={def?.errorRef?.name ?? ""}
      placeholder="e.g. Payment failed"
      onCommit={(v) => onChange({ "__eventDef.errorName": v })}
    />
  </>
);

const EscalationFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = ({
  def,
  onChange,
}) => (
  <>
    <PropertyInput
      label="Escalation Code"
      value={def?.escalationRef?.escalationCode ?? ""}
      placeholder="e.g. ESC_TIMEOUT"
      onCommit={(v) => onChange({ "__eventDef.escalationCode": v })}
    />
    <PropertyInput
      label="Escalation Name"
      value={def?.escalationRef?.name ?? ""}
      placeholder="e.g. Approval timeout"
      onCommit={(v) => onChange({ "__eventDef.escalationName": v })}
    />
  </>
);

const TerminateFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = () => (
  <p className="text-micro text-sm-gray-500">
    Terminates the current process scope.
  </p>
);

const FIELD_MAP: Record<string, React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }>> = {
  "bpmn:TimerEventDefinition": TimerFields,
  "bpmn:MessageEventDefinition": MessageFields,
  "bpmn:SignalEventDefinition": SignalFields,
  "bpmn:ErrorEventDefinition": ErrorFields,
  "bpmn:EscalationEventDefinition": EscalationFields,
  "bpmn:TerminateEventDefinition": TerminateFields,
};

export const EventDefinitionSection: React.FC<EventDefinitionSectionProps> = ({
  element,
  onChange,
}) => {
  const def = getEventDefinition(element);
  const defType = getEventDefType(def);

  if (!def || !defType) {
    return (
      <p className="text-micro text-sm-gray-500">
        No event definition configured.
      </p>
    );
  }

  const Fields = FIELD_MAP[defType];
  if (!Fields) {
    return (
      <p className="text-micro text-sm-gray-500">
        Event type: {defType}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Fields def={def} onChange={onChange} />
    </div>
  );
};
