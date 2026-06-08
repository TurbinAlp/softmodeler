import * as React from "react";

type DurationUnit = "days" | "hours" | "minutes" | "seconds";

const UNIT_LABELS: Record<DurationUnit, string> = {
  days: "Days",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
};

const UNIT_SHORT: Record<DurationUnit, string> = {
  days: "d",
  hours: "h",
  minutes: "m",
  seconds: "s",
};

/** Parse ISO 8601 duration into a value + unit pair */
function parseIsoDuration(iso: string): { value: number; unit: DurationUnit } {
  if (!iso) return { value: 0, unit: "days" };
  const dayMatch = iso.match(/(\d+)D/);
  const hourMatch = iso.match(/(\d+)H/);
  const minMatch = iso.match(/(\d+)M/);
  const secMatch = iso.match(/(\d+)S/);
  if (secMatch) return { value: parseInt(secMatch[1]!, 10), unit: "seconds" };
  if (minMatch) return { value: parseInt(minMatch[1]!, 10), unit: "minutes" };
  if (hourMatch) return { value: parseInt(hourMatch[1]!, 10), unit: "hours" };
  if (dayMatch) return { value: parseInt(dayMatch[1]!, 10), unit: "days" };
  return { value: 0, unit: "days" };
}

/** Build ISO 8601 duration from value + unit */
function buildIsoDuration(val: number, unit: DurationUnit): string {
  if (val <= 0) return "";
  switch (unit) {
    case "days":
      return `P${val}D`;
    case "hours":
      return `PT${val}H`;
    case "minutes":
      return `PT${val}M`;
    case "seconds":
      return `PT${val}S`;
  }
}

interface DurationInputProps {
  value: string;
  onChange: (iso: string) => void;
  /** Which units to offer. Defaults to all four. */
  units?: DurationUnit[];
}

export const DurationInput: React.FC<DurationInputProps> = ({
  value,
  onChange,
  units = ["days", "hours", "minutes", "seconds"],
}) => {
  const parsed = parseIsoDuration(value);
  const [numValue, setNumValue] = React.useState(parsed.value);
  const [unit, setUnit] = React.useState<DurationUnit>(
    units.includes(parsed.unit) ? parsed.unit : units[0]!,
  );
  const [focused, setFocused] = React.useState(false);

  const ref = React.useRef({ numValue, unit });
  ref.current = { numValue, unit };

  React.useEffect(() => {
    const p = parseIsoDuration(value);
    setNumValue(p.value);
    if (units.includes(p.unit)) setUnit(p.unit);
  }, [value]);

  const commit = (v?: number, u?: DurationUnit) => {
    const finalVal = v ?? ref.current.numValue;
    const finalUnit = u ?? ref.current.unit;
    onChange(buildIsoDuration(finalVal, finalUnit));
  };

  const singleUnit = units.length === 1;

  return (
    <div
      className="flex items-stretch overflow-hidden transition-all"
      style={{
        borderRadius: 8,
        border: `1.5px solid ${focused ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)"}`,
        background: "var(--color-slate-blue-surface)",
        boxShadow: focused
          ? "0 0 0 3px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)"
          : "none",
        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
      }}
    >
      {/* Number input */}
      <input
        type="number"
        min={0}
        value={numValue || ""}
        placeholder="0"
        className="flex-1 bg-transparent text-[13px] outline-none"
        style={{
          height: 36,
          padding: "0 12px",
          color: "var(--color-sm-black)",
          minWidth: 0,
          border: "none",
          fontFamily: "inherit",
          MozAppearance: "textfield",
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          commit();
        }}
        onChange={(e) => {
          const n = Math.max(0, parseInt(e.target.value, 10) || 0);
          setNumValue(n);
          ref.current.numValue = n;
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
      />

      {/* Divider */}
      <div
        style={{
          width: 1,
          alignSelf: "stretch",
          background: focused ? "color-mix(in srgb, var(--color-slate-blue) 20%, transparent)" : "var(--color-slate-blue-line)",
          transition: "background 0.2s ease",
        }}
      />

      {/* Unit selector or static badge */}
      {singleUnit ? (
        <span
          className="flex shrink-0 select-none items-center text-[12px] font-semibold uppercase tracking-wide"
          style={{
            padding: "0 14px",
            color: "var(--color-slate-blue-soft)",
            background: focused ? "color-mix(in srgb, var(--color-slate-blue) 6%, transparent)" : "var(--color-slate-blue-surface)",
            letterSpacing: "0.04em",
            transition: "background 0.2s ease",
          }}
        >
          {UNIT_LABELS[units[0]!]}
        </span>
      ) : (
        <div className="relative shrink-0" style={{ background: focused ? "color-mix(in srgb, var(--color-slate-blue) 6%, transparent)" : "var(--color-slate-blue-surface)", transition: "background 0.2s ease" }}>
          <select
            value={unit}
            onChange={(e) => {
              const u = e.target.value as DurationUnit;
              setUnit(u);
              ref.current.unit = u;
              commit(ref.current.numValue, u);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="h-full w-full cursor-pointer appearance-none bg-transparent pr-7 pl-3 text-[12px] font-semibold uppercase tracking-wide outline-none"
            style={{
              color: "var(--color-slate-blue)",
              minWidth: 100,
              letterSpacing: "0.04em",
              border: "none",
              fontFamily: "inherit",
            }}
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {UNIT_LABELS[u]}
              </option>
            ))}
          </select>
          {/* Chevron */}
          <svg
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            style={{ opacity: 0.5 }}
          >
            <path
              d="M2.5 3.75L5 6.25L7.5 3.75"
              stroke="var(--color-slate-blue)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
