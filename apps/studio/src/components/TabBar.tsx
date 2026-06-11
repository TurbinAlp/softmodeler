import * as React from "react";
import { useNavigate } from "react-router";
import { Plus, X, Save, Undo2, Redo2, GitBranch, Table2, FolderTree } from "lucide-react";
import { IconButton, Separator } from "@softmodeler/ui-kit";
import { useCommandStack } from "@softmodeler/modeler-core";
import { useEditorStore } from "../store/editor-store.js";
import { api, type ModelType } from "../lib/api.js";
import { useFileManagement } from "../hooks/use-file-management.js";
import {
  CreateDiagramDialog,
  type CreateDiagramResult,
  type ImportDiagramResult,
} from "./CreateDiagramDialog.js";

const TYPE_ICON: Record<ModelType, React.ReactNode> = {
  bpmn: <GitBranch size={13} />,
  dmn: <Table2 size={13} />,
  cmmn: <FolderTree size={13} />,
};

function slug(name: string): string {
  return (
    name.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_-]/g, "").replace(/^([^a-z_])/, "_$1") ||
    "process"
  );
}

export function TabBar() {
  const navigate = useNavigate();
  const { tabs, activeTabId, currentAppId, closeTab, switchTab, renameTab, openModel } = useEditorStore();
  const { canUndo, canRedo, undo, redo } = useCommandStack();
  const { handleSave } = useFileManagement();

  const activeType = tabs.find((t) => t.id === activeTabId)?.type;
  const exportTooltip = activeType === "dmn" ? "Export DMN (Ctrl+S)" : "Export BPMN (Ctrl+S)";

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const commitRename = () => {
    if (editingId && editValue.trim()) {
      const tab = tabs.find((t) => t.id === editingId);
      renameTab(editingId, editValue.trim());
      if (tab) void api.renameModel(tab.modelId, editValue.trim());
    }
    setEditingId(null);
  };

  const close = (tabId: string) => {
    const remaining = tabs.length - 1;
    closeTab(tabId);
    if (remaining <= 0) navigate(`/app/${currentAppId}`);
  };

  const handleCreate = async (r: CreateDiagramResult) => {
    setDialogOpen(false);
    const m = await api.createModel(currentAppId, {
      name: r.name,
      key: r.key,
      type: r.type,
      description: r.description,
    });
    void openModel(currentAppId, m.id);
  };
  const handleImport = async (r: ImportDiagramResult) => {
    setDialogOpen(false);
    const m = await api.createModel(currentAppId, {
      name: r.fileName,
      key: slug(r.fileName),
      type: r.type,
      xml: r.xml,
    });
    void openModel(currentAppId, m.id);
  };

  return (
    <>
      <div className="flex h-10 items-center gap-1 border-b border-slate-blue-faint bg-white px-2 shrink-0">
        {/* Action cluster */}
        <IconButton variant="ghost" size="sm" onClick={handleSave} tooltip={exportTooltip}>
          <Save size={16} />
        </IconButton>
        <IconButton variant="ghost" size="sm" disabled={!canUndo} onClick={undo} tooltip="Undo (Ctrl+Z)">
          <Undo2 size={16} />
        </IconButton>
        <IconButton variant="ghost" size="sm" disabled={!canRedo} onClick={redo} tooltip="Redo (Ctrl+Y)">
          <Redo2 size={16} />
        </IconButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        {/* Open-model tabs */}
        <div className="flex items-end gap-0.5 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const isEditing = editingId === tab.id;
            return (
              <div
                key={tab.id}
                className={`group relative flex h-8 max-w-[200px] shrink-0 cursor-pointer select-none items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium transition-colors ${
                  isActive ? "bg-slate-blue-faint text-slate-blue" : "text-slate-blue-soft hover:bg-slate-blue-surface"
                }`}
                onClick={() => switchTab(tab.id)}
                onDoubleClick={() => {
                  setEditingId(tab.id);
                  setEditValue(tab.name);
                }}
              >
                {tab.isDirty && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage-green" />}
                <span className="shrink-0 text-slate-blue-muted">{TYPE_ICON[tab.type]}</span>
                {isEditing ? (
                  <input
                    ref={inputRef}
                    className="w-full min-w-[60px] border-b border-slate-blue bg-transparent text-[12px] font-medium outline-none"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Enter") commitRename();
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="truncate">{tab.name}</span>
                )}
                <span
                  className="shrink-0 rounded p-0.5 opacity-0 transition-opacity hover:bg-slate-blue-line group-hover:opacity-70 hover:!opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    close(tab.id);
                  }}
                >
                  <X size={12} />
                </span>
              </div>
            );
          })}
          <button
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-slate-blue-soft transition-colors hover:bg-slate-blue-faint hover:text-sage-green"
            onClick={() => setDialogOpen(true)}
            title="New diagram"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <CreateDiagramDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />
    </>
  );
}
