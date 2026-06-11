import * as React from "react";
import { ChevronDown, X } from "lucide-react";
import { useDmnModeler, getHitPolicy, setHitPolicy } from "@softmodeler/dmn-core";

const POLICIES: { value: string; label: string }[] = [
  { value: "UNIQUE", label: "Unique" },
  { value: "FIRST", label: "First" },
  { value: "PRIORITY", label: "Priority" },
  { value: "ANY", label: "Any" },
  { value: "COLLECT", label: "Collect" },
  { value: "RULE ORDER", label: "Rule order" },
  { value: "OUTPUT ORDER", label: "Output order" },
];

const AGGREGATIONS: { value: string; label: string }[] = [
  { value: "", label: "None (list)" },
  { value: "SUM", label: "Sum" },
  { value: "MIN", label: "Min" },
  { value: "MAX", label: "Max" },
  { value: "COUNT", label: "Count" },
];

const EXPLANATIONS: Record<string, string> = {
  UNIQUE: "Only a single rule may match.",
  FIRST: "The first matching rule (top to bottom) decides the result.",
  PRIORITY: "The matching rule with the highest output priority wins.",
  ANY: "Multiple rules may match, but they must give the same result.",
  COLLECT: "Outputs of all matching rules are collected.",
  "RULE ORDER": "Outputs of all matching rules, in rule order.",
  "OUTPUT ORDER": "Outputs of all matching rules, in output order.",
};

const labelFor = (v: string) => POLICIES.find((p) => p.value === v)?.label ?? v;
const aggLabelFor = (v?: string) => (v ? AGGREGATIONS.find((a) => a.value === v)?.label ?? v : "");

/**
 * Branded hit-policy control for the DMN editor: a sage badge above the table
 * that opens a modal to pick the policy (and the collect operator when the
 * policy is Collect). Reads/writes the active decision table via dmn-js.
 */
export function DmnHitPolicyBar() {
  const modeler = useDmnModeler();
  const [policy, setPolicy] = React.useState("UNIQUE");
  const [aggregation, setAggregation] = React.useState<string | undefined>(undefined);
  const [open, setOpen] = React.useState(false);

  const refresh = React.useCallback(() => {
    if (!modeler) return;
    const s = getHitPolicy(modeler);
    setPolicy(s.hitPolicy);
    setAggregation(s.aggregation);
  }, [modeler]);

  React.useEffect(() => {
    if (!modeler) return;
    refresh();
    const h = () => refresh();
    modeler.on("views.changed", h);
    modeler.on("commandStack.changed", h);
    return () => {
      modeler.off("views.changed", h);
      modeler.off("commandStack.changed", h);
    };
  }, [modeler, refresh]);

  if (!modeler) return null;

  const badge = `Hit policy: ${labelFor(policy)}${policy === "COLLECT" && aggregation ? ` · ${aggLabelFor(aggregation)}` : ""}`;

  return (
    <div className="pointer-events-auto flex items-center gap-3 px-8 pt-6 pb-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-colors"
        style={{ background: "var(--color-sage-green)" }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 88%, black)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-sage-green)")}
        title="Change hit policy"
      >
        {badge}
        <ChevronDown size={14} />
      </button>
      <span className="text-[12.5px] text-slate-blue-muted">{EXPLANATIONS[policy] ?? ""}</span>

      {open && (
        <HitPolicyDialog
          policy={policy}
          aggregation={aggregation}
          onClose={() => setOpen(false)}
          onFinishAction={(p, a) => {
            setHitPolicy(modeler, p, p === "COLLECT" ? a : undefined);
            setOpen(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function HitPolicyDialog({
  policy,
  aggregation,
  onClose,
  onFinishAction,
}: {
  policy: string;
  aggregation?: string;
  onClose: () => void;
  onFinishAction: (policy: string, aggregation?: string) => void;
}) {
  const [draftPolicy, setDraftPolicy] = React.useState(policy);
  const [draftAgg, setDraftAgg] = React.useState(aggregation ?? "");

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(26, 26, 26, 0.4)", backdropFilter: "blur(2px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex w-full max-w-[480px] flex-col overflow-hidden rounded-2xl bg-white"
        style={{
          boxShadow:
            "0 1px 2px color-mix(in srgb, var(--color-slate-blue) 4%, transparent), 0 20px 48px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)",
          animation: "sm-dialog-enter 0.2s ease-out",
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-md p-1.5 text-slate-blue-soft transition-colors hover:bg-slate-blue-faint"
        >
          <X size={16} />
        </button>

        <div className="px-7 pt-6 pb-2">
          <h1 className="text-[16px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
            Select Decision Table Hit Policy
          </h1>
        </div>

        <div className="flex flex-col gap-4 px-7 py-3">
          <Field label="Hit policy">
            <Select value={draftPolicy} onChange={setDraftPolicy} options={POLICIES} />
          </Field>
          <p className="-mt-1 text-[12px] text-slate-blue-muted">{EXPLANATIONS[draftPolicy] ?? ""}</p>

          {draftPolicy === "COLLECT" && (
            <Field label="Collect operator">
              <Select value={draftAgg} onChange={setDraftAgg} options={AGGREGATIONS} />
            </Field>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-7 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-5 py-2 text-[13px] font-semibold transition-colors"
            style={{ color: "var(--color-slate-blue-soft)", border: "1.5px solid var(--color-slate-blue-line)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-slate-blue-surface)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            Cancel
          </button>
          <button
            onClick={() => onFinishAction(draftPolicy, draftAgg || undefined)}
            className="rounded-lg px-6 py-2 text-[13px] font-semibold text-white transition-all"
            style={{ background: "var(--color-sage-green)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 85%, black)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-sage-green)")}
          >
            Finish
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.05em]" style={{ color: "var(--color-slate-blue)" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-slate-blue-line bg-white px-3.5 py-2.5 text-[13px] text-sm-black outline-none focus:border-sage-green"
        style={{ boxShadow: "none" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-blue-muted" />
    </div>
  );
}
