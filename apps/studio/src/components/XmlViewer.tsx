import { lazy, Suspense } from "react";
import { X } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";

const MonacoEditor = lazy(() => import("@monaco-editor/react"));

export function XmlViewer() {
  const { currentXml, toggleXmlViewer } = useEditorStore();

  return (
    <div className="flex h-full flex-col border-l border-slate-blue-faint bg-white">
      <div className="flex items-center justify-between border-b border-slate-blue-faint px-3 py-2 shrink-0">
        <h3 className="text-sm font-medium text-slate-blue">XML Source</h3>
        <button
          className="rounded p-1 text-slate-blue-soft hover:bg-slate-blue-faint transition-colors"
          onClick={toggleXmlViewer}
          aria-label="Close XML viewer"
        >
          <X size={14} />
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-sm text-slate-blue-soft">
              Loading editor...
            </div>
          }
        >
          <MonacoEditor
            language="xml"
            value={currentXml}
            theme="vs-light"
            options={{
              readOnly: true,
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              wordWrap: "on",
              automaticLayout: true,
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
