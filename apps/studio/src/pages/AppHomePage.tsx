import * as React from "react";
import { useParams, useNavigate } from "react-router";
import {
  ChevronLeft,
  GitBranch,
  Table2,
  FolderTree,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useAppsStore, type ModelType, type ModelEntry } from "../store/apps-store.js";
import {
  CreateDiagramDialog,
  type CreateDiagramResult,
  type ImportDiagramResult,
} from "../components/CreateDiagramDialog.js";

const TYPE_META: Record<ModelType, { label: string; icon: React.ReactNode }> = {
  bpmn: { label: "BPMN 2.0", icon: <GitBranch size={20} /> },
  dmn: { label: "DMN", icon: <Table2 size={20} /> },
  cmmn: { label: "CMMN", icon: <FolderTree size={20} /> },
};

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

  const hydrated = useAppsStore((s) => s._hydrated);
  const app = useAppsStore((s) => s.apps.find((a) => a.id === appId));
  const addModel = useAppsStore((s) => s.addModel);
  const deleteModel = useAppsStore((s) => s.deleteModel);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [createType, setCreateType] = React.useState<ModelType>("bpmn");
  const [comingSoon, setComingSoon] = React.useState<ModelType | null>(null);

  React.useEffect(() => {
    if (hydrated && !app) navigate("/", { replace: true });
  }, [hydrated, app, navigate]);

  if (!hydrated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-off-white">
        <p className="text-[13px] text-slate-blue-soft">Loading…</p>
      </div>
    );
  }
  if (!app) return null;

  const openModel = (model: ModelEntry) => {
    if (model.type === "bpmn") {
      navigate("/editor", { state: { xml: model.xml, fileName: model.name } });
    } else {
      setComingSoon(model.type);
    }
  };

  const openCreate = (type: ModelType) => {
    setCreateType(type);
    setCreateOpen(true);
  };

  const handleCreate = (result: CreateDiagramResult) => {
    setCreateOpen(false);
    const modelId = addModel(app.id, {
      name: result.name,
      key: result.key,
      type: result.type,
      description: result.description,
    });
    if (result.type === "bpmn") {
      const model = useAppsStore.getState().getModel(app.id, modelId);
      if (model) navigate("/editor", { state: { xml: model.xml, fileName: model.name } });
    }
  };

  const handleImport = (result: ImportDiagramResult) => {
    setCreateOpen(false);
    const modelId = addModel(app.id, {
      name: result.fileName,
      key: slug(result.fileName),
      type: "bpmn",
      xml: result.xml,
    });
    const model = useAppsStore.getState().getModel(app.id, modelId);
    if (model) navigate("/editor", { state: { xml: model.xml, fileName: model.name } });
  };

  const handleDelete = (model: ModelEntry) => {
    if (confirm(`Delete diagram "${model.name}"?`)) deleteModel(app.id, model.id);
  };

  return (
    <div className="relative flex h-screen w-screen flex-col bg-off-white">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--color-slate-blue-line) 0.5px, transparent 0.5px)",
          backgroundSize: "32px 32px",
          opacity: 0.4,
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center gap-3 border-b border-slate-blue-faint bg-white px-4 py-3">
        <button
          onClick={() => navigate("/")}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-blue-soft transition-colors hover:bg-slate-blue-faint hover:text-slate-blue"
          title="Back to apps"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[16px] font-semibold tracking-[-0.01em]" style={{ color: "var(--color-sm-black)" }}>
            {app.name}
          </h1>
          <p className="truncate font-mono text-[11px] text-slate-blue-muted">{app.key}</p>
        </div>
        {app.models.length > 0 && (
          <button
            onClick={() => openCreate("bpmn")}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold text-white transition-all"
            style={{ background: "var(--color-slate-blue)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-slate-blue-deep)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-slate-blue)")}
          >
            <Plus size={16} /> New diagram
          </button>
        )}
      </header>

      {/* Body */}
      <div className="relative z-10 mx-auto w-full max-w-[920px] flex-1 overflow-y-auto px-8 py-8">
        {app.models.length === 0 ? (
          <CreateFirstDiagram onPick={openCreate} />
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {app.models.map((model) => (
              <div
                key={model.id}
                onClick={() => openModel(model)}
                className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl border-[1.5px] bg-white p-5 transition-all"
                style={{ borderColor: "var(--color-slate-blue-line)" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-slate-blue)";
                  e.currentTarget.style.boxShadow = "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
                  >
                    {TYPE_META[model.type].icon}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(model);
                    }}
                    className="rounded-md p-1.5 opacity-0 transition-all group-hover:opacity-100"
                    style={{ color: "var(--color-slate-blue-soft)" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--color-status-error-faint)";
                      e.currentTarget.style.color = "var(--color-status-error)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "var(--color-slate-blue-soft)";
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="truncate text-[14px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
                    {model.name}
                  </span>
                  <span className="truncate font-mono text-[11px]" style={{ color: "var(--color-slate-blue-soft)" }}>
                    {model.key}
                  </span>
                </div>
                <span
                  className="mt-auto w-fit rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue-soft)" }}
                >
                  {TYPE_META[model.type].label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateDiagramDialog
        open={createOpen}
        initialType={createType}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />

      {comingSoon && <ComingSoonModal type={comingSoon} onClose={() => setComingSoon(null)} />}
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
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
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
              e.currentTarget.style.borderColor = "var(--color-slate-blue)";
              e.currentTarget.style.boxShadow = "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
            >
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

function ComingSoonModal({ type, onClose }: { type: ModelType; onClose: () => void }) {
  const label = type === "dmn" ? "Decision (DMN)" : "Case (CMMN)";
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(26, 26, 26, 0.4)", backdropFilter: "blur(2px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[420px] rounded-2xl bg-white p-7 text-center" style={{ boxShadow: "0 20px 48px color-mix(in srgb, var(--color-slate-blue) 14%, transparent)" }}>
        <button onClick={onClose} className="absolute top-4 right-4 rounded-md p-1.5 text-slate-blue-soft transition-colors hover:bg-slate-blue-faint">
          <X size={16} />
        </button>
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}>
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
