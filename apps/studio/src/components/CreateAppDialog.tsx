import * as React from "react";
import { Upload, Info, FileUp, X } from "lucide-react";

type DialogTab = "create" | "import";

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

export interface CreateAppResult {
  name: string;
  key: string;
  description: string;
}

export interface ImportAppResult {
  xml: string;
  fileName: string;
}

interface CreateAppDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (result: CreateAppResult) => void;
  onImport: (result: ImportAppResult) => void;
}

export function CreateAppDialog({ open, onClose, onCreate, onImport }: CreateAppDialogProps) {
  const [activeTab, setActiveTab] = React.useState<DialogTab>("create");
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
      setName("");
      setKey("");
      setKeyTouched(false);
      setDescription("");
      setImportFile(null);
      setIsDragging(false);
    }
  }, [open]);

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
            "0 1px 2px color-mix(in srgb, var(--color-slate-blue) 4%, transparent), 0 4px 12px color-mix(in srgb, var(--color-slate-blue) 8%, transparent), 0 20px 48px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)",
          animation: "sm-dialog-enter 0.2s ease-out",
        }}
      >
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
            Create or import an app
          </h1>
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
        <div className="flex min-h-[340px]">
          <div className="flex flex-1 flex-col p-8">
            {activeTab === "create" ? (
              <div className="flex flex-1 flex-col gap-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <FieldLabel required>App Name</FieldLabel>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Cash Operations"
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
                      placeholder="cash_operations"
                      className="sm-welcome-input mt-1.5"
                    />
                  </div>
                </div>
                <div className="flex flex-1 flex-col">
                  <FieldLabel>Description</FieldLabel>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional description for this app..."
                    rows={3}
                    className="sm-welcome-input mt-1.5 flex-1 resize-none py-2.5"
                  />
                </div>
              </div>
            ) : (
              <ImportTabContent
                importFile={importFile}
                setImportFile={setImportFile}
                isDragging={isDragging}
                setIsDragging={setIsDragging}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files[0];
                  if (file) readFile(file);
                }}
                onSelect={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFile(file);
                }}
                fileInputRef={fileInputRef}
              />
            )}
          </div>

          {/* Info sidebar */}
          <div
            className="flex w-[240px] shrink-0 flex-col gap-4 border-l border-slate-blue-faint p-6"
            style={{ background: "var(--color-slate-blue-surface)" }}
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "var(--color-sage-green)" }}
            >
              <Info size={16} color="#fff" />
            </div>
            <p className="text-[12.5px] leading-[1.65]" style={{ color: "var(--color-slate-blue-soft)" }}>
              {activeTab === "create"
                ? "An app groups related models — processes, decisions and cases. After creating it you'll add models from the app workspace."
                : "Importing a BPMN file creates a new app containing that process. You can add more models to the app afterwards."}
            </p>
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
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (activeTab === "create") {
                if (!canCreate) return;
                onCreate({ name: name.trim(), key: key.trim(), description });
              } else {
                if (!importFile) return;
                onImport({ xml: importFile.xml, fileName: stripExtension(importFile.name) });
              }
            }}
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
            {activeTab === "create" ? "Create App" : "Import"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ImportTabContent({
  importFile,
  setImportFile,
  isDragging,
  setIsDragging,
  onDrop,
  onSelect,
  fileInputRef,
}: {
  importFile: { name: string; xml: string } | null;
  setImportFile: (f: { name: string; xml: string } | null) => void;
  isDragging: boolean;
  setIsDragging: (v: boolean) => void;
  onDrop: (e: React.DragEvent) => void;
  onSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept=".bpmn,.bpmn20.xml,.xml"
        className="hidden"
        onChange={onSelect}
      />
      {importFile ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div
            className="flex items-center gap-3 rounded-xl border-[1.5px] px-5 py-4"
            style={{ borderColor: "var(--color-sage-green)", background: "var(--color-sage-green-faint)" }}
          >
            <FileUp size={20} style={{ color: "var(--color-sage-green)" }} />
            <div className="flex flex-col">
              <span className="text-[13px] font-semibold" style={{ color: "var(--color-sm-black)" }}>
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
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div
          className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-[2px] border-dashed transition-all"
          style={{
            borderColor: isDragging ? "var(--color-slate-blue)" : "var(--color-slate-blue-line)",
            background: "var(--color-slate-blue-surface)",
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: "var(--color-slate-blue-faint)" }}
          >
            <Upload size={24} style={{ color: "var(--color-slate-blue-soft)" }} />
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-[13px]" style={{ color: "var(--color-sm-black)" }}>
              <span
                className="font-semibold underline decoration-dotted underline-offset-2"
                style={{ color: "var(--color-slate-blue)" }}
              >
                Upload a file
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

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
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
