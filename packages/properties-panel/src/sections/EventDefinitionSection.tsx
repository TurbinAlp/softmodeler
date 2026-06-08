import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import { Calendar, ChevronLeft, ChevronRight, Clock } from "lucide-react";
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

/* ── Date/Time Picker helpers ── */

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const DAY_HEADERS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

function buildIsoFromParts(year: number, month: number, day: number, hour: number, minute: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month + 1)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00.000Z`;
}

function formatDisplay(d: Date | null): string {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} at ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getCalendarDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1; // Monday-start
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  // Pad to complete the last row (multiple of 7) — no extra empty rows
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Custom date/time picker with calendar dropdown */
const DateTimeInput: React.FC<{
  value: string;
  onChange: (iso: string) => void;
}> = ({ value, onChange }) => {
  const parsed = parseIsoDate(value);
  const now = new Date();

  const [open, setOpen] = React.useState(false);
  const [yearPicking, setYearPicking] = React.useState(false);
  const [viewYear, setViewYear] = React.useState(parsed?.getFullYear() ?? now.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(parsed?.getMonth() ?? now.getMonth());
  const [selYear, setSelYear] = React.useState(parsed?.getFullYear() ?? now.getFullYear());
  const [selMonth, setSelMonth] = React.useState(parsed?.getMonth() ?? now.getMonth());
  const [selDay, setSelDay] = React.useState(parsed?.getDate() ?? now.getDate());
  const [hourStr, setHourStr] = React.useState(String(parsed?.getHours() ?? 0).padStart(2, "0"));
  const [minuteStr, setMinuteStr] = React.useState(String(parsed?.getMinutes() ?? 0).padStart(2, "0"));

  const containerRef = React.useRef<HTMLDivElement>(null);

  // Derived numeric values
  const hourNum = Math.max(0, Math.min(23, parseInt(hourStr, 10) || 0));
  const minuteNum = Math.max(0, Math.min(59, parseInt(minuteStr, 10) || 0));

  // Sync from external value
  React.useEffect(() => {
    const d = parseIsoDate(value);
    if (d) {
      setSelYear(d.getFullYear());
      setSelMonth(d.getMonth());
      setSelDay(d.getDate());
      setHourStr(String(d.getHours()).padStart(2, "0"));
      setMinuteStr(String(d.getMinutes()).padStart(2, "0"));
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
  }, [value]);

  // Close on outside click
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setYearPicking(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const commit = (y: number, mo: number, d: number, h: number, mi: number) => {
    onChange(buildIsoFromParts(y, mo, d, h, mi));
  };

  const selectDay = (day: number) => {
    setSelYear(viewYear);
    setSelMonth(viewMonth);
    setSelDay(day);
    commit(viewYear, viewMonth, day, hourNum, minuteNum);
  };

  const selectToday = () => {
    const t = new Date();
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    setSelYear(t.getFullYear());
    setSelMonth(t.getMonth());
    setSelDay(t.getDate());
    const h = t.getHours(), m = t.getMinutes();
    setHourStr(String(h).padStart(2, "0"));
    setMinuteStr(String(m).padStart(2, "0"));
    commit(t.getFullYear(), t.getMonth(), t.getDate(), h, m);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  const commitHour = (raw: string) => {
    const v = Math.max(0, Math.min(23, parseInt(raw, 10) || 0));
    setHourStr(String(v).padStart(2, "0"));
    commit(selYear, selMonth, selDay, v, minuteNum);
  };

  const commitMinute = (raw: string) => {
    const v = Math.max(0, Math.min(59, parseInt(raw, 10) || 0));
    setMinuteStr(String(v).padStart(2, "0"));
    commit(selYear, selMonth, selDay, hourNum, v);
  };

  const days = getCalendarDays(viewYear, viewMonth);
  const selectedDate = new Date(selYear, selMonth, selDay);
  const today = new Date();
  const displayStr = formatDisplay(parsed);

  // Year picker: show range around current viewYear
  const yearStart = viewYear - 6;
  const years = Array.from({ length: 12 }, (_, i) => yearStart + i);

  return (
    <div ref={containerRef} className="flex flex-col gap-1">
      <label
        className="text-[11px] font-semibold uppercase tracking-[0.04em]"
        style={{ color: "var(--color-slate-blue)" }}
      >
        Date &amp; Time
      </label>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => { setOpen(!open); setYearPicking(false); }}
        className="flex w-full items-center gap-2 text-left text-[13px] outline-none"
        style={{
          height: 38,
          padding: "0 10px 0 12px",
          borderRadius: 8,
          border: `1.5px solid ${open ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)"}`,
          background: open ? "#fff" : "var(--color-slate-blue-surface)",
          boxShadow: open ? "0 0 0 3px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)" : "none",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease",
          color: displayStr ? "var(--color-sm-black)" : "var(--color-slate-blue-muted)",
        }}
      >
        <Calendar size={14} style={{ color: "var(--color-slate-blue-soft)", flexShrink: 0 }} />
        <span className="flex-1 truncate">
          {displayStr || "Select date and time..."}
        </span>
        <ChevronRight
          size={12}
          style={{
            color: "var(--color-slate-blue-soft)",
            flexShrink: 0,
            transform: open ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="mt-1.5 flex flex-col overflow-hidden rounded-xl bg-white"
          style={{
            width: 310,
            border: "1.5px solid var(--color-slate-blue-line)",
            boxShadow: "0 4px 20px color-mix(in srgb, var(--color-slate-blue) 14%, transparent), 0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)",
            animation: "sm-dialog-enter 0.15s ease-out",
          }}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {/* Month/Year nav */}
          <div
            className="flex items-center justify-between px-3 py-2.5"
            style={{ borderBottom: "1px solid var(--color-slate-blue-faint)" }}
          >
            <button
              type="button"
              onClick={yearPicking ? () => setViewYear(viewYear - 12) : prevMonth}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors"
              style={{ color: "var(--color-slate-blue-soft)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-slate-blue-faint)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => setYearPicking(!yearPicking)}
              className="rounded-md px-2 py-0.5 text-[13px] font-semibold transition-colors"
              style={{ color: "var(--color-sm-black)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-slate-blue-faint)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              {yearPicking ? `${yearStart} – ${yearStart + 11}` : `${MONTH_NAMES[viewMonth]} ${viewYear}`}
            </button>
            <button
              type="button"
              onClick={yearPicking ? () => setViewYear(viewYear + 12) : nextMonth}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors"
              style={{ color: "var(--color-slate-blue-soft)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-slate-blue-faint)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {yearPicking ? (
            /* Year grid */
            <div className="grid grid-cols-3 gap-1.5 p-3">
              {years.map((y) => {
                const isCurrent = y === viewYear;
                const isThisYear = y === today.getFullYear();
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => { setViewYear(y); setYearPicking(false); }}
                    className="flex h-9 items-center justify-center rounded-lg text-[12px] font-medium transition-all"
                    style={{
                      background: isCurrent ? "var(--color-slate-blue)" : "transparent",
                      color: isCurrent ? "#fff" : isThisYear ? "var(--color-sage-green)" : "var(--color-sm-black)",
                      fontWeight: isThisYear && !isCurrent ? 700 : 500,
                      boxShadow: isThisYear && !isCurrent ? "inset 0 0 0 1.5px var(--color-sage-green-soft)" : "none",
                    }}
                    onMouseEnter={(e) => { if (!isCurrent) e.currentTarget.style.background = "var(--color-slate-blue-faint)"; }}
                    onMouseLeave={(e) => { if (!isCurrent) e.currentTarget.style.background = "transparent"; }}
                  >
                    {y}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              {/* Day headers */}
              <div className="grid grid-cols-7 px-2.5 pt-2">
                {DAY_HEADERS.map((d) => (
                  <div
                    key={d}
                    className="flex h-7 items-center justify-center text-[10px] font-semibold uppercase"
                    style={{ color: "var(--color-sage-green-soft)", letterSpacing: "0.06em" }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 px-2.5 pb-2">
                {days.map((day, i) => {
                  if (day === null) return <div key={`e-${i}`} className="h-8" />;

                  const cellDate = new Date(viewYear, viewMonth, day);
                  const isSelected = isSameDay(cellDate, selectedDate);
                  const isToday = isSameDay(cellDate, today);

                  return (
                    <button
                      key={`d-${i}`}
                      type="button"
                      onClick={() => selectDay(day)}
                      className="flex h-8 w-full items-center justify-center rounded-lg text-[12px] font-medium transition-all"
                      style={{
                        background: isSelected ? "var(--color-slate-blue)" : "transparent",
                        color: isSelected ? "#fff" : isToday ? "var(--color-sage-green)" : "var(--color-sm-black)",
                        fontWeight: isToday && !isSelected ? 700 : 500,
                        boxShadow: isToday && !isSelected ? "inset 0 0 0 1.5px var(--color-sage-green-soft)" : "none",
                      }}
                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--color-slate-blue-faint)"; }}
                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Time + Now row */}
          <div
            className="flex items-center gap-3 px-3.5 py-3"
            style={{ borderTop: "1px solid var(--color-slate-blue-faint)", background: "var(--color-slate-blue-surface)" }}
          >
            <Clock size={15} style={{ color: "var(--color-slate-blue-soft)", flexShrink: 0 }} />

            {/* Hour */}
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={hourStr}
              className="w-[46px] rounded-lg bg-white text-center text-[15px] font-semibold outline-none"
              style={{
                height: 36,
                border: "1.5px solid var(--color-slate-blue-line)",
                color: "var(--color-sm-black)",
                padding: 0,
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "var(--color-slate-blue)";
                e.currentTarget.style.boxShadow = "0 0 0 3px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)";
                e.currentTarget.select();
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
                e.currentTarget.style.boxShadow = "none";
                commitHour(e.currentTarget.value);
              }}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 2);
                setHourStr(v);
              }}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              }}
            />

            <span className="text-[16px] font-bold" style={{ color: "var(--color-slate-blue-soft)" }}>:</span>

            {/* Minute */}
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={minuteStr}
              className="w-[46px] rounded-lg bg-white text-center text-[15px] font-semibold outline-none"
              style={{
                height: 36,
                border: "1.5px solid var(--color-slate-blue-line)",
                color: "var(--color-sm-black)",
                padding: 0,
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "var(--color-slate-blue)";
                e.currentTarget.style.boxShadow = "0 0 0 3px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)";
                e.currentTarget.select();
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
                e.currentTarget.style.boxShadow = "none";
                commitMinute(e.currentTarget.value);
              }}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 2);
                setMinuteStr(v);
              }}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              }}
            />

            <span className="text-[12px] font-medium" style={{ color: "var(--color-sage-green-soft)" }}>hrs</span>

            <div className="flex-1" />

            {/* Now button */}
            <button
              type="button"
              onClick={selectToday}
              className="rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors"
              style={{ color: "var(--color-slate-blue)", background: "var(--color-slate-blue-faint)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--color-slate-blue-line)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--color-slate-blue-faint)"; }}
            >
              Now
            </button>
          </div>
        </div>
      )}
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
          style={{ color: "var(--color-slate-blue)" }}
        >
          Repeat Count
          <span className="ml-1 normal-case font-normal tracking-normal" style={{ color: "var(--color-sage-green-soft)" }}>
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
            color: "var(--color-sm-black)",
            fontFamily: "inherit",
            borderRadius: 8,
            border: `1.5px solid ${focused ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)"}`,
            background: focused ? "#fff" : "var(--color-slate-blue-surface)",
            boxShadow: focused ? "0 0 0 3px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)" : "none",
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
          style={{ color: "var(--color-slate-blue)" }}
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
