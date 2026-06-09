import { Table2, FolderTree, X } from "lucide-react";

/** Shown when a user opens a DMN/CMMN model whose editor isn't built yet. */
export function ComingSoonModal({ type, onClose }: { type: "dmn" | "cmmn"; onClose: () => void }) {
  const label = type === "dmn" ? "Decision (DMN)" : "Case (CMMN)";
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(26, 26, 26, 0.4)", backdropFilter: "blur(2px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-[420px] rounded-2xl bg-white p-7 text-center"
        style={{ boxShadow: "0 20px 48px color-mix(in srgb, var(--color-slate-blue) 14%, transparent)" }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-md p-1.5 text-slate-blue-soft transition-colors hover:bg-slate-blue-faint"
        >
          <X size={16} />
        </button>
        <div
          className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
        >
          {type === "dmn" ? <Table2 size={26} /> : <FolderTree size={26} />}
        </div>
        <h2 className="text-[17px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
          {label} editor coming soon
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--color-slate-blue-soft)" }}>
          This diagram is saved in your app. Its visual editor isn't available yet — it will open here once shipped.
        </p>
      </div>
    </div>
  );
}
