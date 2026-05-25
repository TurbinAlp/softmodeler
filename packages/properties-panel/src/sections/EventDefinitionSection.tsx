import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import { PropertyInput } from "../components/PropertyInput.js";
import { DurationInput } from "../components/DurationInput.js";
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

/** Convert ISO datetime (2026-01-01T00:00:00Z) to datetime-local value (2026-01-01T00:00) */
function isoToLocal(iso: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

/** Convert datetime-local value to ISO string */
function localToIso(local: string): string {
  if (!local) return "";
  try {
    const d = new Date(local);
    if (isNaN(d.getTime())) return "";
    return d.toISOString();
  } catch {
    return "";
  }
}

/** Friendly date/time picker using native datetime-local */
const DateTimeInput: React.FC<{
  value: string;
  onChange: (iso: string) => void;
}> = ({ value, onChange }) => {
  const [focused, setFocused] = React.useState(false);
  const localVal = isoToLocal(value);

  return (
    <div className="flex flex-col gap-1">
      <label
        className="text-[11px] font-semibold uppercase tracking-[0.04em]"
        style={{ color: "#3D5A6C" }}
      >
        Date &amp; Time
      </label>
      <input
        type="datetime-local"
        value={localVal}
        className="w-full cursor-pointer bg-transparent text-[13px] outline-none"
        style={{
          height: 38,
          padding: "0 12px",
          color: localVal ? "#1A1A1A" : "#9AABB7",
          fontFamily: "inherit",
          borderRadius: 8,
          border: `1.5px solid ${focused ? "#3D5A6C" : "#D1DAE0"}`,
          background: focused ? "#fff" : "#FAFBFC",
          boxShadow: focused ? "0 0 0 3px rgba(61, 90, 108, 0.1)" : "none",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease",
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const iso = localToIso(e.target.value);
          if (iso) onChange(iso);
        }}
        onKeyDown={(e) => e.stopPropagation()}
      />
    </div>
  );
};

/** Parse R-repeat cycle format: R3/PT10M → { repeats: 3, duration: "PT10M" } */
function parseCycle(cycle: string): { repeats: number; duration: string } {
  if (!cycle) return { repeats: 0, duration: "" };
  const match = cycle.match(/^R(\d*)\/(P.+)$/);
  if (match) {
    return {
      repeats: match[1] ? parseInt(match[1], 10) : 0,
      duration: match[2]!,
    };
  }
  // If it's just a duration without R prefix
  if (cycle.startsWith("P")) return { repeats: 0, duration: cycle };
  return { repeats: 0, duration: "" };
}

/** Build R-repeat cycle: { repeats: 3, duration: "PT10M" } → R3/PT10M */
function buildCycle(repeats: number, duration: string): string {
  if (!duration) return "";
  if (repeats > 0) return `R${repeats}/${duration}`;
  return `R/${duration}`; // infinite repeat
}

/** Friendly cycle input: repeat count + interval duration */
const CycleInput: React.FC<{
  value: string;
  onChange: (v: string) => void;
}> = ({ value, onChange }) => {
  const parsed = parseCycle(value);
  const [repeats, setRepeats] = React.useState(parsed.repeats);
  const [duration, setDuration] = React.useState(parsed.duration);
  const [focused, setFocused] = React.useState(false);

  const ref = React.useRef({ repeats, duration });
  ref.current = { repeats, duration };

  React.useEffect(() => {
    const p = parseCycle(value);
    setRepeats(p.repeats);
    setDuration(p.duration);
  }, [value]);

  const commitCycle = (r?: number, d?: string) => {
    const finalR = r ?? ref.current.repeats;
    const finalD = d ?? ref.current.duration;
    onChange(buildCycle(finalR, finalD));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Repeat count */}
      <div className="flex flex-col gap-1">
        <label
          className="text-[11px] font-semibold uppercase tracking-[0.04em]"
          style={{ color: "#3D5A6C" }}
        >
          Repeat Count
          <span className="ml-1 normal-case font-normal tracking-normal" style={{ color: "#8AA092" }}>
            (0 = infinite)
          </span>
        </label>
        <input
          type="number"
          min={0}
          value={repeats || ""}
          placeholder="0 (infinite)"
          className="w-full bg-transparent text-[13px] outline-none"
          style={{
            height: 38,
            padding: "0 12px",
            color: "#1A1A1A",
            fontFamily: "inherit",
            borderRadius: 8,
            border: `1.5px solid ${focused ? "#3D5A6C" : "#D1DAE0"}`,
            background: focused ? "#fff" : "#FAFBFC",
            boxShadow: focused ? "0 0 0 3px rgba(61, 90, 108, 0.1)" : "none",
            transition: "border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease",
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            commitCycle();
          }}
          onChange={(e) => {
            const n = Math.max(0, parseInt(e.target.value, 10) || 0);
            setRepeats(n);
            ref.current.repeats = n;
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
        />
      </div>

      {/* Interval duration */}
      <div className="flex flex-col gap-1">
        <label
          className="text-[11px] font-semibold uppercase tracking-[0.04em]"
          style={{ color: "#3D5A6C" }}
        >
          Interval
        </label>
        <DurationInput
          value={duration}
          onChange={(iso) => {
            setDuration(iso);
            ref.current.duration = iso;
            commitCycle(ref.current.repeats, iso);
          }}
        />
      </div>
    </div>
  );
};

const TimerFields: React.FC<{ def: any; onChange: (changes: Record<string, any>) => void }> = ({
  def,
  onChange,
}) => {
  const timeDate = def?.timeDate?.body ?? "";
  const timeDuration = def?.timeDuration?.body ?? "";
  const timeCycle = def?.timeCycle?.body ?? "";

  // Detect which timer type is active (check object existence, not just body value)
  let timerType = "none";
  if (def?.timeDate) timerType = "timeDate";
  else if (def?.timeDuration) timerType = "timeDuration";
  else if (def?.timeCycle) timerType = "timeCycle";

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
        <DateTimeInput
          value={timeDate}
          onChange={(v) => onChange({ "__eventDef.timeDate": v })}
        />
      )}
      {timerType === "timeDuration" && (
        <DurationInput
          value={timeDuration}
          onChange={(iso) => onChange({ "__eventDef.timeDuration": iso })}
        />
      )}
      {timerType === "timeCycle" && (
        <CycleInput
          value={timeCycle}
          onChange={(v) => onChange({ "__eventDef.timeCycle": v })}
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
    <div className="flex flex-col gap-4">
      <Fields def={def} onChange={onChange} />
    </div>
  );
};
