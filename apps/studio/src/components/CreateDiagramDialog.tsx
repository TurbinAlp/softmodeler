import * as React from "react";
import { GitBranch, Table2, FolderTree, Upload, FileUp, X } from "lucide-react";
import type { ModelType } from "../store/apps-store.js";

type DialogTab = "create" | "import";

const TYPE_OPTIONS: { type: ModelType; label: string; sublabel: string; icon: React.ReactNode }[] = [
  { type: "bpmn", label: "Process", sublabel: "BPMN 2.0", icon: <GitBranch size={22} /> },
  { type: "dmn", label: "Decision", sublabel: "DMN", icon: <Table2 size={22} /> },
  { type: "cmmn", label: "Case", sublabel: "CMMN", icon: <FolderTree size={22} /> },
];

function nameToKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/^([^a-z_])/, "_$1");
}

function stripExtension(name: string): string {
  return name.replace(/\.(bpmn20\.xml|bpmn|dmn|xml)$/i, "");
}

/** Detect the model type of an imported file from its name/namespace. */
function detectType(name: string, xml: string): ModelType {
  if (/\.dmn$/i.test(name)) return "dmn";
  if (/spec\/DMN\//i.test(xml) || /flowable\.org\/dmn/i.test(xml)) return "dmn";
  return "bpmn";
}

export interface CreateDiagramResult {
  name: string;
  key: string;
  description: string;
  type: ModelType;
}
export interface ImportDiagramResult {
  xml: string;
  fileName: string;
  type: ModelType;
}

interface Props {
  open: boolean;
  initialType?: ModelType;
  onClose: () => void;
  onCreate: (result: CreateDiagramResult) => void;
  onImport: (result: ImportDiagramResult) => void;
}

export function CreateDiagramDialog({ open, initialType = "bpmn", onClose, onCreate, onImport }: Props) {
  const [activeTab, setActiveTab] = React.useState<DialogTab>("create");
  const [type, setType] = React.useState<ModelType>(initialType);
  const [name, setName] = React.useState("");
  const [key, setKey] = React.useState("");
  const [keyTouched, setKeyTouched] = React.useState(false);
  const [description, setDescription] = React.useState("");
  const [importFile, setImportFile] = React.useState<{ name: string; xml: string } | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setActiveTab("create");
      setType(initialType);
      setName("");
      setKey("");
      setKeyTouched(false);
      setDescription("");
      setImportFile(null);
      setIsDragging(false);
    }
  }, [open, initialType]);

  React.useEffect(() => {
    if (!keyTouched) setKey(name ? nameToKey(name) : "");
  }, [name, keyTouched]);

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const xml = e.target?.result as string;
      if (xml) setImportFile({ name: file.name, xml });
    };
    reader.readAsText(file);
  };

  const canCreate = name.trim().length > 0 && key.trim().length > 0;
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(26, 26, 26, 0.4)", backdropFilter: "blur(2px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex w-full max-w-[720px] flex-col overflow-hidden rounded-2xl bg-white"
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

        <div className="border-b border-slate-blue-faint px-8 pt-7 pb-0">
          <h1 className="mb-5 text-center text-[17px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
            Add a diagram
          </h1>
          <div className="flex gap-0">
            {(["create", "import"] as DialogTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="relative px-5 pb-3 text-[13px] font-semibold capitalize transition-colors"
                style={{ color: activeTab === tab ? "var(--color-slate-blue)" : "var(--color-slate-blue-soft)" }}
              >
                {tab}
                {activeTab === tab && (
                  <span
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full"
                    style={{ background: "var(--color-sage-green)" }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="p-8">
          {activeTab === "create" ? (
            <div className="flex flex-col gap-5">
              <div>
                <FieldLabel required>Type</FieldLabel>
                <div className="mt-1.5 flex gap-2.5">
                  {TYPE_OPTIONS.map((opt) => {
                    const selected = type === opt.type;
                    return (
                      <button
                        key={opt.type}
                        onClick={() => setType(opt.type)}
                        className="group flex flex-1 items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left transition-all"
                        style={{
                          borderColor: selected ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)",
                          background: selected ? "var(--color-slate-blue-surface)" : "#fff",
                        }}
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            background: selected ? "var(--color-slate-blue)" : "var(--color-slate-blue-faint)",
                            color: selected ? "#fff" : "var(--color-slate-blue-soft)",
                          }}
                        >
                          {opt.icon}
                        </div>
                        <div className="flex flex-col">
                          <span
                            className="text-[13px] font-semibold leading-tight"
                            style={{ color: selected ? "var(--color-slate-blue)" : "var(--color-sm-black)" }}
                          >
                            {opt.label}
                          </span>
                          <span className="text-[11px] leading-tight" style={{ color: "var(--color-sage-green-soft)" }}>
                            {opt.sublabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>Name</FieldLabel>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="My Diagram"
                    className="sm-welcome-input mt-1.5"
                    autoFocus
                  />
                </div>
                <div>
                  <FieldLabel required>Key</FieldLabel>
                  <input
                    type="text"
                    value={key}
                    onChange={(e) => {
                      setKeyTouched(true);
                      setKey(e.target.value);
                    }}
                    placeholder="my_diagram"
                    className="sm-welcome-input mt-1.5"
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Description</FieldLabel>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description..."
                  rows={2}
                  className="sm-welcome-input mt-1.5 resize-none py-2.5"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              <input
                ref={fileInputRef}
                type="file"
                accept=".bpmn,.bpmn20.xml,.xml,.dmn"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFile(file);
                }}
              />
              {importFile ? (
                <div className="flex items-center gap-3 rounded-xl border-[1.5px] px-5 py-4" style={{ borderColor: "var(--color-sage-green)", background: "var(--color-sage-green-faint)" }}>
                  <FileUp size={20} style={{ color: "var(--color-sage-green)" }} />
                  <span className="flex-1 truncate text-[13px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
                    {importFile.name}
                  </span>
                  <button onClick={() => setImportFile(null)} className="rounded-md p-1 text-slate-blue-soft">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div
                  className="flex h-[180px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-[2px] border-dashed transition-all"
                  style={{
                    borderColor: isDragging ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)",
                    background: "var(--color-slate-blue-surface)",
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files[0];
                    if (file) readFile(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={24} style={{ color: "var(--color-slate-blue-soft)" }} />
                  <p className="text-[13px]" style={{ color: "var(--color-sm-black)" }}>
                    <span className="font-semibold underline decoration-dotted underline-offset-2" style={{ color: "var(--color-slate-blue)" }}>
                      Upload a BPMN or DMN file
                    </span>{" "}
                    or drag and drop
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-blue-faint px-8 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-5 py-2 text-[13px] font-semibold transition-colors"
            style={{ color: "var(--color-slate-blue-soft)", border: "1.5px solid var(--color-slate-blue-line)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (activeTab === "create") {
                if (!canCreate) return;
                onCreate({ name: name.trim(), key: key.trim(), description, type });
              } else {
                if (!importFile) return;
                onImport({
                  xml: importFile.xml,
                  fileName: stripExtension(importFile.name),
                  type: detectType(importFile.name, importFile.xml),
                });
              }
            }}
            disabled={activeTab === "create" ? !canCreate : !importFile}
            className="rounded-lg px-6 py-2 text-[13px] font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: "var(--color-sage-green)" }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 85%, black)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "var(--color-sage-green)";
            }}
          >
            {activeTab === "create" ? "Create" : "Import"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="text-[11px] font-semibold uppercase tracking-[0.05em]" style={{ color: "var(--color-slate-blue)" }}>
      {children}
      {required && <span className="ml-0.5" style={{ color: "var(--color-status-error)" }}>*</span>}
    </label>
  );
}
