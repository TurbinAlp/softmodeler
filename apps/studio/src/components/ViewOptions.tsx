import { List, LayoutGrid, ArrowDownAZ, ArrowUpAZ, CalendarDays } from "lucide-react";

export type ViewMode = "grid" | "list";
export type SortKey = "name" | "date";
export type SortDir = "asc" | "desc";

/** Shared list/grid + sort popover used by the apps listing and app detail pages. */
export function ViewOptions({
  view,
  setView,
  sortKey,
  setSortKey,
  sortDir,
  setSortDir,
  onClose,
}: {
  view: ViewMode;
  setView: (v: ViewMode) => void;
  sortKey: SortKey;
  setSortKey: (k: SortKey) => void;
  sortDir: SortDir;
  setSortDir: (d: SortDir) => void;
  onClose: () => void;
}) {
  const Seg = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      onClick={onClick}
      className="flex h-8 w-9 items-center justify-center rounded-md transition-colors"
      style={{
        background: active ? "var(--color-slate-blue-faint)" : "transparent",
        color: active ? "var(--color-slate-blue)" : "var(--color-slate-blue-soft)",
      }}
    >
      {children}
    </button>
  );
  return (
    <>
      <div className="fixed inset-0 z-20" onClick={onClose} />
      <div className="absolute right-0 z-30 mt-2 w-[260px] rounded-xl border border-slate-blue-faint bg-white p-4 shadow-xl">
        <p className="mb-3 text-[14px] font-semibold text-slate-blue">View options</p>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[12.5px] text-slate-blue-soft">View</span>
          <div className="flex gap-1 rounded-lg border border-slate-blue-line p-0.5">
            <Seg active={view === "list"} onClick={() => setView("list")}><List size={16} /></Seg>
            <Seg active={view === "grid"} onClick={() => setView("grid")}><LayoutGrid size={16} /></Seg>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] text-slate-blue-soft">Sort</span>
          <div className="flex gap-2">
            <div className="flex gap-1 rounded-lg border border-slate-blue-line p-0.5">
              <Seg active={sortKey === "name"} onClick={() => setSortKey("name")}>
                <span className="text-[12px] font-bold">Aa</span>
              </Seg>
              <Seg active={sortKey === "date"} onClick={() => setSortKey("date")}><CalendarDays size={15} /></Seg>
            </div>
            <div className="flex gap-1 rounded-lg border border-slate-blue-line p-0.5">
              <Seg active={sortDir === "asc"} onClick={() => setSortDir("asc")}><ArrowDownAZ size={15} /></Seg>
              <Seg active={sortDir === "desc"} onClick={() => setSortDir("desc")}><ArrowUpAZ size={15} /></Seg>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
