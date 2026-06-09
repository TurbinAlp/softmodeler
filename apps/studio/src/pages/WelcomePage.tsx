import * as React from "react";
import { useNavigate } from "react-router";
import { Plus, GitBranch, Boxes, Trash2, Layers } from "lucide-react";
import {
  CreateAppDialog,
  type CreateAppResult,
  type ImportAppResult,
} from "../components/CreateAppDialog.js";
import { useAppsStore } from "../store/apps-store.js";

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

export function WelcomePage() {
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const apps = useAppsStore((s) => s.apps);
  const hydrated = useAppsStore((s) => s._hydrated);
  const createApp = useAppsStore((s) => s.createApp);
  const deleteApp = useAppsStore((s) => s.deleteApp);
  const addModel = useAppsStore((s) => s.addModel);

  const handleCreate = (result: CreateAppResult) => {
    setDialogOpen(false);
    const id = createApp(result);
    navigate(`/app/${id}`);
  };

  const handleImport = (result: ImportAppResult) => {
    setDialogOpen(false);
    const key = slug(result.fileName);
    const appId = createApp({ name: result.fileName, key, description: "" });
    addModel(appId, {
      name: result.fileName,
      key,
      type: "bpmn",
      xml: result.xml,
    });
    navigate(`/app/${appId}`);
  };

  return (
    <div className="relative flex h-screen w-screen flex-col bg-off-white">
      {/* Dot pattern background */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--color-slate-blue-line) 0.5px, transparent 0.5px)",
          backgroundSize: "32px 32px",
          opacity: 0.4,
        }}
      />

      {!hydrated ? (
        <div className="relative z-10 flex flex-1 items-center justify-center">
          <p className="text-[13px]" style={{ color: "var(--color-slate-blue-soft)" }}>
            Loading…
          </p>
        </div>
      ) : apps.length === 0 ? (
        <EmptyState onCreate={() => setDialogOpen(true)} />
      ) : (
        <AppsList
          apps={apps}
          onOpen={(id) => navigate(`/app/${id}`)}
          onDelete={deleteApp}
          onNew={() => setDialogOpen(true)}
        />
      )}

      <CreateAppDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-10">
      <div className="flex flex-col items-center gap-3">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{
            background: "linear-gradient(135deg, var(--color-slate-blue) 0%, var(--color-slate-blue-soft) 100%)",
            boxShadow: "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 25%, transparent)",
          }}
        >
          <GitBranch size={30} color="#fff" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <h1 className="text-[28px] font-bold tracking-[-0.02em]" style={{ color: "var(--color-sm-black)" }}>
            SoftModeler
          </h1>
          <p className="text-[14px]" style={{ color: "var(--color-slate-blue-soft)" }}>
            Flowable BPMN 2.0 Process Designer
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          onClick={onCreate}
          className="group flex w-[280px] items-center gap-4 rounded-2xl border-[1.5px] bg-white px-6 py-5 transition-all"
          style={{
            borderColor: "var(--color-slate-blue-line)",
            boxShadow: "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)",
          }}
        >
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
          >
            <Plus size={24} />
          </div>
          <div className="flex flex-col items-start gap-0.5">
            <span className="text-[15px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
              Create or import an app
            </span>
            <span className="text-[12px]" style={{ color: "var(--color-slate-blue-soft)" }}>
              Start by creating your first app
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}

function AppsList({
  apps,
  onOpen,
  onDelete,
  onNew,
}: {
  apps: ReturnType<typeof useAppsStore.getState>["apps"];
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-1 flex-col gap-6 overflow-y-auto px-8 py-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{
              background: "linear-gradient(135deg, var(--color-slate-blue) 0%, var(--color-slate-blue-soft) 100%)",
            }}
          >
            <GitBranch size={20} color="#fff" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold tracking-[-0.01em]" style={{ color: "var(--color-sm-black)" }}>
              Your Apps
            </h1>
            <p className="text-[12.5px]" style={{ color: "var(--color-slate-blue-soft)" }}>
              {apps.length} app{apps.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold text-white transition-all"
          style={{ background: "var(--color-slate-blue)" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-slate-blue-deep)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-slate-blue)")}
        >
          <Plus size={16} /> New App
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {apps.map((app) => (
          <div
            key={app.id}
            onClick={() => onOpen(app.id)}
            className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl border-[1.5px] bg-white p-5 transition-all"
            style={{
              borderColor: "var(--color-slate-blue-line)",
              boxShadow: "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue)";
              e.currentTarget.style.boxShadow = "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
              e.currentTarget.style.boxShadow = "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)";
            }}
          >
            <div className="flex items-start justify-between">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
              >
                <Boxes size={22} />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete app "${app.name}" and its models?`)) onDelete(app.id);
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
                aria-label="Delete app"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-semibold leading-tight" style={{ color: "var(--color-sm-black)" }}>
                {app.name}
              </span>
              <span className="font-mono text-[11px]" style={{ color: "var(--color-slate-blue-soft)" }}>
                {app.key}
              </span>
            </div>
            <div className="mt-auto flex items-center gap-1.5 text-[11.5px]" style={{ color: "var(--color-slate-blue-muted)" }}>
              <Layers size={13} />
              {app.models.length} model{app.models.length === 1 ? "" : "s"}
            </div>
          </div>
        ))}

        <button
          onClick={onNew}
          className="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed transition-all"
          style={{ borderColor: "var(--color-slate-blue-line)", color: "var(--color-slate-blue-soft)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--color-slate-blue)";
            e.currentTarget.style.color = "var(--color-slate-blue)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
            e.currentTarget.style.color = "var(--color-slate-blue-soft)";
          }}
        >
          <Plus size={22} />
          <span className="text-[13px] font-semibold">New App</span>
        </button>
      </div>
    </div>
  );
}
