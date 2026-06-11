import * as React from "react";
import { useParams, useNavigate } from "react-router";
import {
  Box,
  Search,
  SlidersHorizontal,
  Plus,
  Trash2,
  GitBranch,
  Table2,
  FolderTree,
} from "lucide-react";
import { useAppsStore, type ModelType, type ModelRecord } from "../store/apps-store.js";
import {
  CreateDiagramDialog,
  type CreateDiagramResult,
  type ImportDiagramResult,
} from "../components/CreateDiagramDialog.js";
import { ViewOptions, type ViewMode, type SortKey, type SortDir } from "../components/ViewOptions.js";

type TypeFilter = "all" | ModelType;

const TYPE_META: Record<ModelType, { label: string; icon: React.ReactNode }> = {
  bpmn: { label: "Process", icon: <GitBranch size={18} /> },
  dmn: { label: "Decision", icon: <Table2 size={18} /> },
  cmmn: { label: "Case", icon: <FolderTree size={18} /> },
};

const SUBTABS: { key: TypeFilter; label: string }[] = [
  { key: "all", label: "All models" },
  { key: "bpmn", label: "Processes" },
  { key: "dmn", label: "Decisions" },
  { key: "cmmn", label: "Cases" },
];

const fmtDate = (t: number) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(t));

function slug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_-]/g, "")
      .replace(/^([^a-z_])/, "_$1") || "process"
  );
}

export function AppHomePage() {
  const { appId } = useParams();
  const navigate = useNavigate();

  const loadApp = useAppsStore((s) => s.loadApp);
  const current = useAppsStore((s) => s.current);
  const addModel = useAppsStore((s) => s.addModel);
  const deleteModel = useAppsStore((s) => s.deleteModel);

  const [status, setStatus] = React.useState<"loading" | "ok" | "missing">("loading");
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<TypeFilter>("all");
  const [view, setView] = React.useState<ViewMode>("list");
  const [sortKey, setSortKey] = React.useState<SortKey>("name");
  const [sortDir, setSortDir] = React.useState<SortDir>("asc");
  const [optionsOpen, setOptionsOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [createType, setCreateType] = React.useState<ModelType>("bpmn");
  const [menuFor, setMenuFor] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!appId) return;
    let alive = true;
    setStatus("loading");
    void loadApp(appId).then(() => {
      if (!alive) return;
      const cur = useAppsStore.getState().current;
      setStatus(cur && cur.id === appId ? "ok" : "missing");
    });
    return () => {
      alive = false;
    };
  }, [appId, loadApp]);

  React.useEffect(() => {
    if (status === "missing") navigate("/app", { replace: true });
  }, [status, navigate]);

  if (status === "loading") {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-off-white">
        <p className="text-[13px] text-slate-blue-soft">Loading…</p>
      </div>
    );
  }
  if (status === "missing" || !current) return null;
  const app = current;

  const matches = (n: string) => n.toLowerCase().includes(query.trim().toLowerCase());
  const models = app.models
    .filter((m) => (typeFilter === "all" ? true : m.type === typeFilter) && matches(m.name))
    .sort((x, y) => {
      const r = sortKey === "name" ? x.name.localeCompare(y.name) : x.updatedAt - y.updatedAt;
      return sortDir === "asc" ? r : -r;
    });

  const openModel = (m: ModelRecord) => navigate(`/app/${app.id}/model/${m.id}`);
  const openCreate = (type: ModelType) => {
    setCreateType(type);
    setCreateOpen(true);
  };
  const handleCreate = async (result: CreateDiagramResult) => {
    setCreateOpen(false);
    const m = await addModel(app.id, {
      name: result.name,
      key: result.key,
      type: result.type,
      description: result.description,
    });
    navigate(`/app/${app.id}/model/${m.id}`);
  };
  const handleImport = async (result: ImportDiagramResult) => {
    setCreateOpen(false);
    const m = await addModel(app.id, {
      name: result.fileName,
      key: slug(result.fileName),
      type: result.type,
      xml: result.xml,
    });
    navigate(`/app/${app.id}/model/${m.id}`);
  };
  const handleDelete = (m: ModelRecord) => {
    setMenuFor(null);
    if (confirm(`Delete diagram "${m.name}"?`)) void deleteModel(app.id, m.id);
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

      {/* ── Top bar (consistent with apps listing) ── */}
      <header className="relative z-20 flex h-14 items-center gap-4 border-b border-slate-blue-faint bg-white px-5">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/app")}
            className="flex cursor-pointer items-center gap-2 rounded-md transition-opacity hover:opacity-75"
            title="Back to apps"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "linear-gradient(135deg, var(--color-sage-green) 0%, var(--color-sage-green-soft) 100%)" }}
            >
              <Box size={18} color="#fff" />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-slate-blue">SoftModeler</span>
          </button>
          <span className="ml-1 flex items-center gap-1 text-[13px]">
            <span className="text-slate-blue-muted">/</span>
            <button
              onClick={() => navigate("/app")}
              className="cursor-pointer rounded px-1.5 py-0.5 font-medium text-slate-blue-soft transition-colors hover:bg-slate-blue-faint hover:text-slate-blue"
            >
              Apps
            </button>
            <span className="text-slate-blue-muted">/</span>
            <span className="rounded px-1.5 py-0.5 font-semibold text-slate-blue">{app.name}</span>
          </span>
        </div>

        <div className="mx-auto flex w-full max-w-[460px] items-center gap-2 rounded-lg border border-slate-blue-line bg-slate-blue-surface px-3 py-1.5">
          <Search size={15} className="text-slate-blue-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search models in this app…"
            className="flex-1 bg-transparent text-[13px] text-sm-black outline-none placeholder:text-slate-blue-muted"
          />
        </div>
      </header>

      {/* ── Body ── */}
      <div className="relative z-10 mx-auto w-full max-w-[1000px] flex-1 overflow-y-auto px-8 py-7">
        <h1 className="text-[24px] font-bold tracking-[-0.01em]" style={{ color: "var(--color-sm-black)" }}>
          {app.name}
        </h1>

        {/* Toolbar */}
        <div className="mt-5 flex items-center gap-3">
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
            onClick={() => openCreate("bpmn")}
            className="flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-semibold text-white transition-all"
            style={{ background: "var(--color-sage-green)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 88%, black)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-sage-green)")}
          >
            <Plus size={16} /> Create
          </button>
        </div>

        {/* Sub-tabs */}
        <nav className="mt-4 flex items-center gap-5 border-b border-slate-blue-faint">
          {SUBTABS.map((t) => {
            const active = typeFilter === t.key;
            const count = t.key === "all" ? app.models.length : app.models.filter((m) => m.type === t.key).length;
            return (
              <button
                key={t.key}
                onClick={() => setTypeFilter(t.key)}
                className="relative cursor-pointer pb-2.5 text-[13px] font-semibold transition-colors"
                style={{ color: active ? "var(--color-slate-blue)" : "var(--color-slate-blue-soft)" }}
              >
                {t.label}
                <span className="ml-1.5 text-[11px] text-slate-blue-muted">{count}</span>
                {active && (
                  <span className="absolute right-0 -bottom-px left-0 h-[2.5px] rounded-full" style={{ background: "var(--color-sage-green)" }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <div className="mt-5">
          {app.models.length === 0 ? (
            <CreateFirstDiagram onPick={openCreate} />
          ) : models.length === 0 ? (
            <p className="py-12 text-center text-[13px] text-slate-blue-soft">No models match.</p>
          ) : view === "list" ? (
            <ModelTable
              models={models}
              menuFor={menuFor}
              setMenuFor={setMenuFor}
              onOpen={openModel}
              onDelete={handleDelete}
            />
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {models.map((m) => (
                <ModelCard key={m.id} model={m} onOpen={() => openModel(m)} onDelete={() => handleDelete(m)} />
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateDiagramDialog
        open={createOpen}
        initialType={createType}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />
    </div>
  );
}

function ModelTable({
  models,
  menuFor,
  setMenuFor,
  onOpen,
  onDelete,
}: {
  models: ModelRecord[];
  menuFor: string | null;
  setMenuFor: (id: string | null) => void;
  onOpen: (m: ModelRecord) => void;
  onDelete: (m: ModelRecord) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-blue-faint bg-white">
      <div className="grid grid-cols-[1fr_140px_220px_48px] items-center border-b border-slate-blue-faint px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-blue-muted">
        <span>Model</span>
        <span>Type</span>
        <span>Modified</span>
        <span />
      </div>
      {models.map((m) => (
        <div
          key={m.id}
          onClick={() => onOpen(m)}
          className="group grid cursor-pointer grid-cols-[1fr_140px_220px_48px] items-center border-b border-slate-blue-faint px-4 py-3 transition-colors last:border-0 hover:bg-slate-blue-surface"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
              {TYPE_META[m.type].icon}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold text-sm-black">{m.name}</p>
              <p className="truncate font-mono text-[11px] text-slate-blue-muted">{m.key}</p>
            </div>
          </div>
          <span className="text-[12.5px] text-slate-blue-soft">{TYPE_META[m.type].label}</span>
          <span className="text-[12.5px] text-slate-blue-muted">{fmtDate(m.updatedAt)}</span>
          <RowMenu
            open={menuFor === m.id}
            onToggle={() => setMenuFor(menuFor === m.id ? null : m.id)}
            onDelete={() => onDelete(m)}
          />
        </div>
      ))}
    </div>
  );
}

function RowMenu({ open, onToggle, onDelete }: { open: boolean; onToggle: () => void; onDelete: () => void }) {
  return (
    <div className="relative flex justify-end" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={onToggle}
        className="flex h-7 w-7 items-center justify-center rounded-md text-slate-blue-soft opacity-0 transition-all hover:bg-slate-blue-faint group-hover:opacity-100"
      >
        <span className="text-[18px] leading-none">⋮</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={onToggle} />
          <div className="absolute top-8 right-0 z-20 w-32 overflow-hidden rounded-lg border border-slate-blue-faint bg-white py-1 shadow-lg">
            <button onClick={onDelete} className="flex w-full items-center gap-2 px-3 py-1.5 text-[12.5px] text-status-error hover:bg-status-error-faint">
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ModelCard({ model, onOpen, onDelete }: { model: ModelRecord; onOpen: () => void; onDelete: () => void }) {
  return (
    <div
      onClick={onOpen}
      className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl border border-slate-blue-line bg-white p-5 transition-all"
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--color-slate-blue)";
        e.currentTarget.style.boxShadow = "0 6px 20px color-mix(in srgb, var(--color-slate-blue) 10%, transparent)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
          {TYPE_META[model.type].icon}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded-md p-1.5 text-slate-blue-soft opacity-0 transition-all hover:bg-status-error-faint hover:text-status-error group-hover:opacity-100"
        >
          <Trash2 size={15} />
        </button>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="truncate text-[14px] font-semibold text-sm-black">{model.name}</span>
        <span className="truncate font-mono text-[11px] text-slate-blue-soft">{model.key}</span>
      </div>
      <span
        className="mt-auto w-fit rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
        style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue-soft)" }}
      >
        {TYPE_META[model.type].label}
      </span>
    </div>
  );
}

const DIAGRAM_TYPES: { type: ModelType; label: string; sublabel: string; icon: React.ReactNode }[] = [
  { type: "bpmn", label: "Process", sublabel: "BPMN 2.0", icon: <GitBranch size={24} /> },
  { type: "dmn", label: "Decision", sublabel: "DMN", icon: <Table2 size={24} /> },
  { type: "cmmn", label: "Case", sublabel: "CMMN", icon: <FolderTree size={24} /> },
];

function CreateFirstDiagram({ onPick }: { onPick: (type: ModelType) => void }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-6 text-center">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[19px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
          Create your first diagram
        </h2>
        <p className="text-[13px]" style={{ color: "var(--color-slate-blue-soft)" }}>
          Choose what to model in this app. You can add more anytime.
        </p>
      </div>
      <div className="flex gap-4">
        {DIAGRAM_TYPES.map((d) => (
          <button
            key={d.type}
            onClick={() => onPick(d.type)}
            className="flex w-[160px] flex-col items-center gap-3 rounded-2xl border-[1.5px] bg-white px-5 py-6 transition-all"
            style={{ borderColor: "var(--color-slate-blue-line)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--color-sage-green)";
              e.currentTarget.style.boxShadow = "0 4px 16px color-mix(in srgb, var(--color-sage-green) 14%, transparent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
              {d.icon}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
                {d.label}
              </span>
              <span className="text-[11px]" style={{ color: "var(--color-sage-green-soft)" }}>
                {d.sublabel}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
