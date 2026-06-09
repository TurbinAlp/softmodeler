import * as React from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Boxes,
  Search,
  SlidersHorizontal,
  Plus,
  List,
  LayoutGrid,
  ArrowDownAZ,
  ArrowUpAZ,
  CalendarDays,
  Trash2,
  GitBranch,
  Table2,
  FolderTree,
} from "lucide-react";
import {
  CreateAppDialog,
  type CreateAppResult,
  type ImportAppResult,
} from "../components/CreateAppDialog.js";
import { ComingSoonModal } from "../components/ComingSoonModal.js";
import { useAppsStore, type ModelType } from "../store/apps-store.js";

type Tab = "apps" | "models";
type ViewMode = "grid" | "list";
type SortKey = "name" | "date";
type SortDir = "asc" | "desc";

function slug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_-]/g, "")
      .replace(/^([^a-z_])/, "_$1") || "app"
  );
}

const TYPE_ICON: Record<ModelType, React.ReactNode> = {
  bpmn: <GitBranch size={26} />,
  dmn: <Table2 size={26} />,
  cmmn: <FolderTree size={26} />,
};

export function WelcomePage() {
  const navigate = useNavigate();
  const apps = useAppsStore((s) => s.apps);
  const hydrated = useAppsStore((s) => s._hydrated);
  const createApp = useAppsStore((s) => s.createApp);
  const deleteApp = useAppsStore((s) => s.deleteApp);
  const addModel = useAppsStore((s) => s.addModel);

  const [tab, setTab] = React.useState<Tab>("apps");
  const [query, setQuery] = React.useState("");
  const [view, setView] = React.useState<ViewMode>("grid");
  const [sortKey, setSortKey] = React.useState<SortKey>("name");
  const [sortDir, setSortDir] = React.useState<SortDir>("asc");
  const [optionsOpen, setOptionsOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [comingSoon, setComingSoon] = React.useState<"dmn" | "cmmn" | null>(null);
  const [menuFor, setMenuFor] = React.useState<string | null>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);

  // Ctrl/Cmd+K focuses search
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const cmp = <T extends { name: string; updatedAt: number }>(x: T, y: T) => {
    const r = sortKey === "name" ? x.name.localeCompare(y.name) : x.updatedAt - y.updatedAt;
    return sortDir === "asc" ? r : -r;
  };
  const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());

  const sortedApps = apps.filter((a) => matches(a.name)).sort(cmp);
  const allModels = apps.flatMap((a) =>
    a.models.map((m) => ({ ...m, appId: a.id, appName: a.name })),
  );
  const sortedModels = allModels.filter((m) => matches(m.name)).sort(cmp);

  const handleCreate = (result: CreateAppResult) => {
    setDialogOpen(false);
    navigate(`/app/${createApp(result)}`);
  };
  const handleImport = (result: ImportAppResult) => {
    setDialogOpen(false);
    const key = slug(result.fileName);
    const appId = createApp({ name: result.fileName, key, description: "" });
    addModel(appId, { name: result.fileName, key, type: "bpmn", xml: result.xml });
    navigate(`/app/${appId}`);
  };
  const openModel = (m: { type: ModelType; xml: string; name: string }) => {
    if (m.type === "bpmn") navigate("/editor", { state: { xml: m.xml, fileName: m.name } });
    else setComingSoon(m.type);
  };

  return (
    <div className="relative flex h-screen w-screen flex-col bg-off-white">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--color-slate-blue-line) 0.5px, transparent 0.5px)",
          backgroundSize: "32px 32px",
          opacity: 0.35,
        }}
      />

      {/* ── Top bar ── */}
      <header className="relative z-20 flex h-14 items-center gap-4 border-b border-slate-blue-faint bg-white px-5">
        <div className="flex items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              background: "linear-gradient(135deg, var(--color-sage-green) 0%, var(--color-sage-green-soft) 100%)",
            }}
          >
            <Box size={18} color="#fff" />
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-slate-blue">SoftModeler</span>
        </div>

        {/* Search */}
        <div className="mx-auto flex w-full max-w-[460px] items-center gap-2 rounded-lg border border-slate-blue-line bg-slate-blue-surface px-3 py-1.5">
          <Search size={15} className="text-slate-blue-muted" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for apps and models…"
            className="flex-1 bg-transparent text-[13px] text-sm-black outline-none placeholder:text-slate-blue-muted"
          />
          <span className="rounded border border-slate-blue-line px-1.5 py-0.5 text-[10px] font-medium text-slate-blue-muted">
            Ctrl K
          </span>
        </div>

        {/* Tabs */}
        <nav className="flex items-center gap-1">
          {(["apps", "models"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="relative px-3 py-1.5 text-[13px] font-semibold capitalize transition-colors"
              style={{ color: tab === t ? "var(--color-slate-blue)" : "var(--color-slate-blue-soft)" }}
            >
              {t}
              {tab === t && (
                <span className="absolute right-2 left-2 -bottom-[14px] h-[2.5px] rounded-full" style={{ background: "var(--color-sage-green)" }} />
              )}
            </button>
          ))}
        </nav>
      </header>

      {/* ── Toolbar ── */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1000px] items-center gap-3 px-8 pt-6">
        <div className="flex flex-1 items-center gap-2 border-b border-slate-blue-line pb-1.5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name"
            className="flex-1 bg-transparent text-[14px] text-sm-black outline-none placeholder:text-slate-blue-muted"
          />
          <div className="relative">
            <button
              onClick={() => setOptionsOpen((o) => !o)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-slate-blue-soft transition-colors hover:bg-slate-blue-faint hover:text-slate-blue"
              title="View options"
            >
              <SlidersHorizontal size={16} />
            </button>
            {optionsOpen && (
              <ViewOptions
                view={view}
                setView={setView}
                sortKey={sortKey}
                setSortKey={setSortKey}
                sortDir={sortDir}
                setSortDir={setSortDir}
                onClose={() => setOptionsOpen(false)}
              />
            )}
          </div>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-semibold text-white transition-all"
          style={{ background: "var(--color-sage-green)" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 88%, black)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-sage-green)")}
        >
          <Plus size={16} /> Create
        </button>
      </div>

      {/* ── Content ── */}
      <div className="relative z-0 mx-auto w-full max-w-[1000px] flex-1 overflow-y-auto px-8 py-8">
        {!hydrated ? (
          <p className="py-20 text-center text-[13px] text-slate-blue-soft">Loading…</p>
        ) : tab === "apps" ? (
          apps.length === 0 ? (
            <EmptyApps onCreate={() => setDialogOpen(true)} />
          ) : (
            <Grid view={view}>
              {sortedApps.map((app) => (
                <Card
                  key={app.id}
                  view={view}
                  icon={<Boxes size={26} />}
                  title={app.name}
                  subtitle={`${app.models.length} model${app.models.length === 1 ? "" : "s"}`}
                  onClick={() => navigate(`/app/${app.id}`)}
                  menuOpen={menuFor === app.id}
                  onMenuToggle={() => setMenuFor((m) => (m === app.id ? null : app.id))}
                  onDelete={() => {
                    setMenuFor(null);
                    if (confirm(`Delete app "${app.name}" and its models?`)) deleteApp(app.id);
                  }}
                />
              ))}
              <AddCard view={view} label="New app" onClick={() => setDialogOpen(true)} />
            </Grid>
          )
        ) : sortedModels.length === 0 ? (
          <p className="py-20 text-center text-[13px] text-slate-blue-soft">
            No models yet. Open an app to add one.
          </p>
        ) : (
          <Grid view={view}>
            {sortedModels.map((m) => (
              <Card
                key={m.id}
                view={view}
                icon={TYPE_ICON[m.type]}
                title={m.name}
                subtitle={m.appName}
                onClick={() => openModel(m)}
              />
            ))}
          </Grid>
        )}
      </div>

      <CreateAppDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />
      {comingSoon && <ComingSoonModal type={comingSoon} onClose={() => setComingSoon(null)} />}
    </div>
  );
}

function Grid({ view, children }: { view: ViewMode; children: React.ReactNode }) {
  return (
    <div className={view === "grid" ? "grid grid-cols-4 gap-5" : "flex flex-col gap-2"}>
      {children}
    </div>
  );
}

function Card({
  view,
  icon,
  title,
  subtitle,
  onClick,
  menuOpen,
  onMenuToggle,
  onDelete,
}: {
  view: ViewMode;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onClick: () => void;
  menuOpen?: boolean;
  onMenuToggle?: () => void;
  onDelete?: () => void;
}) {
  const hasMenu = !!onDelete;
  if (view === "list") {
    return (
      <div
        onClick={onClick}
        className="group flex cursor-pointer items-center gap-3 rounded-xl border border-slate-blue-line bg-white px-4 py-3 transition-all hover:border-slate-blue"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
          {icon}
        </div>
        <span className="flex-1 truncate text-[14px] font-semibold text-sm-black">{title}</span>
        {subtitle && <span className="text-[12px] text-slate-blue-muted">{subtitle}</span>}
        {hasMenu && <DeleteButton onClick={onDelete!} />}
      </div>
    );
  }
  return (
    <div
      onClick={onClick}
      className="group relative flex aspect-[4/3.4] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-slate-blue-line bg-white p-5 transition-all"
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--color-slate-blue)";
        e.currentTarget.style.boxShadow = "0 6px 20px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {hasMenu && (
        <div className="absolute top-2.5 right-2.5" onClick={(e) => e.stopPropagation()}>
          <DeleteButton onClick={onDelete!} open={menuOpen} onToggle={onMenuToggle} kebab />
        </div>
      )}
      <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
        {icon}
      </div>
      <div className="flex flex-col items-center gap-0.5 text-center">
        <span className="max-w-full truncate text-[14px] font-semibold text-sm-black">{title}</span>
        {subtitle && <span className="text-[11.5px] text-slate-blue-muted">{subtitle}</span>}
      </div>
    </div>
  );
}

function DeleteButton({
  onClick,
  open,
  onToggle,
  kebab,
}: {
  onClick: () => void;
  open?: boolean;
  onToggle?: () => void;
  kebab?: boolean;
}) {
  if (!kebab) {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        className="rounded-md p-1.5 text-slate-blue-soft opacity-0 transition-all hover:bg-status-error-faint hover:text-status-error group-hover:opacity-100"
        title="Delete"
      >
        <Trash2 size={15} />
      </button>
    );
  }
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle?.();
        }}
        className="flex h-7 w-7 items-center justify-center rounded-md text-slate-blue-soft opacity-0 transition-all hover:bg-slate-blue-faint group-hover:opacity-100"
        title="Options"
      >
        <span className="text-[18px] leading-none">⋮</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => onToggle?.()} />
          <div className="absolute right-0 z-20 mt-1 w-32 overflow-hidden rounded-lg border border-slate-blue-faint bg-white py-1 shadow-lg">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-[12.5px] text-status-error hover:bg-status-error-faint"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function AddCard({ view, label, onClick }: { view: ViewMode; label: string; onClick: () => void }) {
  if (view === "list") {
    return (
      <button
        onClick={onClick}
        className="flex items-center gap-3 rounded-xl border border-dashed border-slate-blue-line px-4 py-3 text-[13px] font-semibold text-slate-blue-soft transition-colors hover:border-slate-blue hover:text-slate-blue"
      >
        <Plus size={16} /> {label}
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      className="flex aspect-[4/3.4] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-blue-line text-slate-blue-soft transition-colors hover:border-slate-blue hover:text-slate-blue"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-blue-faint">
        <Plus size={22} />
      </div>
      <span className="text-[12.5px] font-semibold">{label}</span>
    </button>
  );
}

function ViewOptions({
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

function EmptyApps({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-5 text-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl"
        style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
      >
        <Boxes size={30} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[18px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
          No apps yet
        </h2>
        <p className="text-[13px]" style={{ color: "var(--color-slate-blue-soft)" }}>
          Create your first app to start modeling processes, decisions and cases.
        </p>
      </div>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-semibold text-white transition-all"
        style={{ background: "var(--color-sage-green)" }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 88%, black)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-sage-green)")}
      >
        <Plus size={16} /> Create app
      </button>
    </div>
  );
}
