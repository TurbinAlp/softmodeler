import * as React from "react";
import { Plus, X } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";
import {
  CreateModelDialog,
  type CreateModelResult,
  type ImportModelResult,
} from "./CreateModelDialog.js";
import { buildProcessXml } from "../lib/default-xml.js";

export function TabBar() {
  const { tabs, activeTabId, addTab, closeTab, switchTab, renameTab } = useEditorStore();
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const startRename = (tabId: string, currentName: string) => {
    setEditingId(tabId);
    setEditValue(currentName);
  };

  const commitRename = () => {
    if (editingId && editValue.trim()) {
      renameTab(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  React.useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const handleCreate = (result: CreateModelResult) => {
    setDialogOpen(false);
    const xml = buildProcessXml(result);
    addTab(result.name, xml);
  };

  const handleImport = (result: ImportModelResult) => {
    setDialogOpen(false);
    addTab(result.fileName, result.xml);
  };

  return (
    <>
      <div className="flex h-9 items-end bg-slate-blue-faint px-1 gap-0.5 overflow-x-auto shrink-0">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const isEditing = editingId === tab.id;

          return (
            <div
              key={tab.id}
              className={`group relative flex items-center gap-1.5 px-3 h-8 text-[12px] font-medium rounded-t-lg transition-colors shrink-0 max-w-[200px] cursor-pointer select-none ${
                isActive
                  ? "bg-white text-sm-black shadow-sm"
                  : "bg-transparent text-slate-blue-soft hover:bg-white/50"
              }`}
              onClick={() => switchTab(tab.id)}
              onDoubleClick={() => startRename(tab.id, tab.name)}
            >
              {isEditing ? (
                <input
                  ref={inputRef}
                  className="w-full min-w-[60px] bg-transparent outline-none text-[12px] font-medium border-b border-slate-blue"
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
              {!isEditing && tab.isDirty && (
                <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-sage-green" />
              )}
              {!isEditing && tabs.length > 1 && (
                <span
                  className={`shrink-0 rounded p-0.5 transition-opacity ${
                    isActive
                      ? "opacity-60 hover:opacity-100 hover:bg-slate-blue-faint"
                      : "opacity-0 group-hover:opacity-60 hover:!opacity-100 hover:bg-slate-blue-line"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                >
                  <X size={12} />
                </span>
              )}
            </div>
          );
        })}
        <button
          className="flex items-center justify-center w-7 h-7 mb-0.5 rounded text-slate-blue-soft hover:bg-white/50 hover:text-slate-blue transition-colors shrink-0"
          onClick={() => setDialogOpen(true)}
          title="New tab"
        >
          <Plus size={14} />
        </button>
      </div>

      <CreateModelDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />
    </>
  );
}
