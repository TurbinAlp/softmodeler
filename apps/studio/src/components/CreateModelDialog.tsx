import * as React from "react";
import {
  GitBranch,
  Table2,
  FolderTree,
  Upload,
  Info,
  FileUp,
  X,
} from "lucide-react";

type DialogTab = "create" | "import";
type ModelType = "bpmn" | "dmn" | "cmmn";

interface ModelOption {
  type: ModelType;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  enabled: boolean;
}

const MODEL_OPTIONS: ModelOption[] = [
  {
    type: "bpmn",
    label: "Process",
    sublabel: "BPMN 2.0",
    icon: <GitBranch size={22} />,
    enabled: true,
  },
  {
    type: "dmn",
    label: "Decision",
    sublabel: "DMN",
    icon: <Table2 size={22} />,
    enabled: false,
  },
  {
    type: "cmmn",
    label: "Case",
    sublabel: "CMMN",
    icon: <FolderTree size={22} />,
    enabled: false,
  },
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
  return name.replace(/\.(bpmn20\.xml|bpmn|xml)$/i, "");
}

export interface CreateModelResult {
  name: string;
  key: string;
  description: string;
  modelType: string;
}

export interface ImportModelResult {
  xml: string;
  fileName: string;
}

interface CreateModelDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (result: CreateModelResult) => void;
  onImport: (result: ImportModelResult) => void;
}

export function CreateModelDialog({
  open,
  onClose,
  onCreate,
  onImport,
}: CreateModelDialogProps) {
  const [activeTab, setActiveTab] = React.useState<DialogTab>("create");

  // Create state
  const [modelType, setModelType] = React.useState<ModelType>("bpmn");
  const [name, setName] = React.useState("");
  const [key, setKey] = React.useState("");
  const [keyTouched, setKeyTouched] = React.useState(false);
  const [description, setDescription] = React.useState("");

  // Import state
  const [importFile, setImportFile] = React.useState<{
    name: string;
    xml: string;
  } | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Reset when opened
  React.useEffect(() => {
    if (open) {
      setActiveTab("create");
      setModelType("bpmn");
      setName("");
      setKey("");
      setKeyTouched(false);
      setDescription("");
      setImportFile(null);
      setIsDragging(false);
    }
  }, [open]);

  // Auto-fill key from name
  React.useEffect(() => {
    if (!keyTouched && name) {
      setKey(nameToKey(name));
    } else if (!keyTouched && !name) {
      setKey("");
    }
  }, [name, keyTouched]);

  const handleCreate = () => {
    if (!name.trim() || !key.trim()) return;
    onCreate({
      name: name.trim(),
      key: key.trim(),
      description,
      modelType,
    });
  };

  const handleImport = () => {
    if (!importFile) return;
    onImport({
      xml: importFile.xml,
      fileName: stripExtension(importFile.name),
    });
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const xml = e.target?.result as string;
      if (xml) setImportFile({ name: file.name, xml });
    };
    reader.readAsText(file);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readFile(file);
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
        className="relative flex w-full max-w-[820px] flex-col overflow-hidden rounded-2xl bg-white"
        style={{
          boxShadow:
            "0 1px 2px color-mix(in srgb, var(--color-slate-blue) 4%, transparent), 0 4px 12px color-mix(in srgb, var(--color-slate-blue) 8%, transparent), 0 20px 48px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)",
          animation: "sm-dialog-enter 0.2s ease-out",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-md p-1.5 transition-colors"
          style={{ color: "var(--color-slate-blue-soft)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-slate-blue-faint)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="border-b border-slate-blue-faint px-8 pt-7 pb-0">
          <h1
            className="mb-5 text-center text-[17px] font-semibold tracking-[-0.01em]"
            style={{ color: "var(--color-sm-black)" }}
          >
            Open or create a new model
          </h1>

          {/* Tabs */}
          <div className="flex gap-0">
            {(["create", "import"] as DialogTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="relative px-5 pb-3 text-[13px] font-semibold capitalize transition-colors"
                style={{
                  color: activeTab === tab ? "var(--color-slate-blue)" : "var(--color-slate-blue-soft)",
                }}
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

        {/* Body */}
        <div className="flex min-h-[420px]">
          {/* Main content */}
          <div className="flex flex-1 flex-col p-8">
            {activeTab === "create" ? (
              <CreateTabContent
                modelType={modelType}
                setModelType={setModelType}
                name={name}
                setName={setName}
                keyValue={key}
                setKey={setKey}
                keyTouched={keyTouched}
                setKeyTouched={setKeyTouched}
                description={description}
                setDescription={setDescription}
              />
            ) : (
              <ImportTabContent
                importFile={importFile}
                setImportFile={setImportFile}
                isDragging={isDragging}
                setIsDragging={setIsDragging}
                handleFileDrop={handleFileDrop}
                handleFileSelect={handleFileSelect}
                fileInputRef={fileInputRef}
              />
            )}
          </div>

          {/* Info sidebar */}
          <div
            className="flex w-[260px] shrink-0 flex-col gap-4 border-l border-slate-blue-faint p-6"
            style={{ background: "var(--color-slate-blue-surface)" }}
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "var(--color-sage-green)" }}
            >
              <Info size={16} color="#fff" />
            </div>
            {activeTab === "create" ? (
              <div className="flex flex-col gap-3">
                <p className="text-[12.5px] leading-[1.65]" style={{ color: "var(--color-slate-blue-soft)" }}>
                  Create a new model by choosing the type and giving it a name.
                  The key is auto-generated from the name, or you can set one
                  yourself.
                </p>
                <p className="text-[12.5px] leading-[1.65]" style={{ color: "var(--color-slate-blue-soft)" }}>
                  Process models use BPMN 2.0 notation and are designed for the
                  Flowable engine. Decision and Case models will be available in
                  a future update.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-[12.5px] leading-[1.65]" style={{ color: "var(--color-slate-blue-soft)" }}>
                  Import an existing model by uploading a file. Supported
                  formats include BPMN 2.0 XML files.
                </p>
                <p className="text-[12.5px] leading-[1.65]" style={{ color: "var(--color-slate-blue-soft)" }}>
                  Accepted extensions:{" "}
                  <span className="font-mono text-[11.5px] font-medium" style={{ color: "var(--color-slate-blue)" }}>
                    .bpmn20.xml
                  </span>
                  ,{" "}
                  <span className="font-mono text-[11.5px] font-medium" style={{ color: "var(--color-slate-blue)" }}>
                    .bpmn
                  </span>
                  ,{" "}
                  <span className="font-mono text-[11.5px] font-medium" style={{ color: "var(--color-slate-blue)" }}>
                    .xml
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-blue-faint px-8 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-5 py-2 text-[13px] font-semibold transition-colors"
            style={{
              color: "var(--color-slate-blue-soft)",
              background: "transparent",
              border: "1.5px solid var(--color-slate-blue-line)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--color-slate-blue-surface)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            Cancel
          </button>
          <button
            onClick={activeTab === "create" ? handleCreate : handleImport}
            disabled={activeTab === "create" ? !canCreate : !importFile}
            className="rounded-lg px-6 py-2 text-[13px] font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: "var(--color-sage-green)" }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled)
                e.currentTarget.style.background = "color-mix(in srgb, var(--color-sage-green) 85%, black)";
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

/* ── Create Tab Content ── */

function CreateTabContent({
  modelType,
  setModelType,
  name,
  setName,
  keyValue,
  setKey,
  keyTouched,
  setKeyTouched,
  description,
  setDescription,
}: {
  modelType: ModelType;
  setModelType: (t: ModelType) => void;
  name: string;
  setName: (v: string) => void;
  keyValue: string;
  setKey: (v: string) => void;
  keyTouched: boolean;
  setKeyTouched: (v: boolean) => void;
  description: string;
  setDescription: (v: string) => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-5">
      {/* Model Type */}
      <div>
        <FieldLabel required>Model Type</FieldLabel>
        <div className="mt-1.5 flex gap-2.5">
          {MODEL_OPTIONS.map((opt) => {
            const isSelected = modelType === opt.type;
            return (
              <button
                key={opt.type}
                disabled={!opt.enabled}
                onClick={() => opt.enabled && setModelType(opt.type)}
                className="group relative flex flex-1 items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left transition-all"
                style={{
                  borderColor: isSelected
                    ? "var(--color-slate-blue)"
                    : opt.enabled
                      ? "var(--color-slate-blue-line)"
                      : "var(--color-slate-blue-faint)",
                  background: isSelected
                    ? "var(--color-slate-blue-surface)"
                    : opt.enabled
                      ? "#fff"
                      : "var(--color-slate-blue-surface)",
                  cursor: opt.enabled ? "pointer" : "default",
                  opacity: opt.enabled ? 1 : 0.55,
                }}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    background: isSelected ? "var(--color-slate-blue)" : "var(--color-slate-blue-faint)",
                    color: isSelected ? "#fff" : "var(--color-slate-blue-soft)",
                    transition: "all 0.15s ease",
                  }}
                >
                  {opt.icon}
                </div>
                <div className="flex flex-col">
                  <span
                    className="text-[13px] font-semibold leading-tight"
                    style={{ color: isSelected ? "var(--color-slate-blue)" : "var(--color-sm-black)" }}
                  >
                    {opt.label}
                  </span>
                  <span
                    className="text-[11px] leading-tight"
                    style={{ color: "var(--color-sage-green-soft)" }}
                  >
                    {opt.enabled ? opt.sublabel : "Coming soon"}
                  </span>
                </div>
                {isSelected && (
                  <div
                    className="absolute top-2 right-2 h-2 w-2 rounded-full"
                    style={{ background: "var(--color-sage-green)" }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Name & Key */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel required>Name</FieldLabel>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Process"
            className="sm-welcome-input mt-1.5"
          />
        </div>
        <div>
          <FieldLabel required>Key</FieldLabel>
          <input
            type="text"
            value={keyValue}
            onChange={(e) => {
              setKeyTouched(true);
              setKey(e.target.value);
            }}
            placeholder="my_process"
            className="sm-welcome-input mt-1.5"
          />
        </div>
      </div>

      {/* Description */}
      <div className="flex flex-1 flex-col">
        <FieldLabel>Description</FieldLabel>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description for this model..."
          rows={3}
          className="sm-welcome-input mt-1.5 flex-1 resize-none py-2.5"
        />
      </div>
    </div>
  );
}

/* ── Import Tab Content ── */

function ImportTabContent({
  importFile,
  setImportFile,
  isDragging,
  setIsDragging,
  handleFileDrop,
  handleFileSelect,
  fileInputRef,
}: {
  importFile: { name: string; xml: string } | null;
  setImportFile: (f: { name: string; xml: string } | null) => void;
  isDragging: boolean;
  setIsDragging: (v: boolean) => void;
  handleFileDrop: (e: React.DragEvent) => void;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept=".bpmn,.bpmn20.xml,.xml"
        className="hidden"
        onChange={handleFileSelect}
      />

      {importFile ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div
            className="flex items-center gap-3 rounded-xl border-[1.5px] px-5 py-4"
            style={{ borderColor: "var(--color-sage-green)", background: "var(--color-sage-green-faint)" }}
          >
            <FileUp size={20} style={{ color: "var(--color-sage-green)" }} />
            <div className="flex flex-col">
              <span
                className="text-[13px] font-semibold"
                style={{ color: "var(--color-sm-black)" }}
              >
                {importFile.name}
              </span>
              <span className="text-[11px]" style={{ color: "var(--color-sage-green-soft)" }}>
                {(importFile.xml.length / 1024).toFixed(1)} KB
              </span>
            </div>
            <button
              onClick={() => setImportFile(null)}
              className="ml-2 rounded-md p-1 transition-colors"
              style={{ color: "var(--color-slate-blue-soft)" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--color-slate-blue-line)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              <X size={14} />
            </button>
          </div>
          <button
            onClick={() => {
              setImportFile(null);
              fileInputRef.current?.click();
            }}
            className="text-[12px] font-medium underline decoration-dotted underline-offset-2"
            style={{ color: "var(--color-slate-blue-soft)" }}
          >
            Choose a different file
          </button>
        </div>
      ) : (
        <div
          className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-[2px] border-dashed transition-all"
          style={{
            borderColor: isDragging ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)",
            background: isDragging ? "var(--color-slate-blue-surface)" : "var(--color-slate-blue-surface)",
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              background: isDragging ? "var(--color-slate-blue-faint)" : "var(--color-slate-blue-faint)",
              transition: "all 0.2s ease",
            }}
          >
            <Upload
              size={24}
              style={{ color: isDragging ? "var(--color-slate-blue)" : "var(--color-slate-blue-soft)" }}
            />
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-[13px]" style={{ color: "var(--color-sm-black)" }}>
              <span
                className="font-semibold underline decoration-dotted underline-offset-2"
                style={{ color: "var(--color-slate-blue)" }}
              >
                Upload files
              </span>{" "}
              or drag and drop
            </p>
            <p className="text-[11.5px]" style={{ color: "var(--color-sage-green-soft)" }}>
              .bpmn20.xml, .bpmn, .xml
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Shared ── */

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label
      className="text-[11px] font-semibold uppercase tracking-[0.05em]"
      style={{ color: "var(--color-slate-blue)" }}
    >
      {children}
      {required && (
        <span className="ml-0.5" style={{ color: "var(--color-status-error)" }}>
          *
        </span>
      )}
    </label>
  );
}
