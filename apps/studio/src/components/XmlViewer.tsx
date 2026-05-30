import { lazy, Suspense, useRef, useEffect, useCallback } from "react";
import { X } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";

const MonacoEditor = lazy(() => import("@monaco-editor/react"));

/** Find the line range for an element with the given id in XML text */
function findElementRange(xml: string, elementId: string): { startLine: number; endLine: number } | null {
  if (!xml || !elementId) return null;
  const lines = xml.split("\n");
  const idPattern = `id="${elementId}"`;
  let startLine = -1;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i]!.includes(idPattern)) {
      startLine = i + 1; // Monaco lines are 1-based
      break;
    }
  }

  if (startLine === -1) return null;

  // Check if it's a self-closing tag or find the closing tag
  const lineText = lines[startLine - 1] ?? "";
  if (lineText.trimEnd().endsWith("/>")) {
    return { startLine, endLine: startLine };
  }

  // Find the tag name to locate its closing tag
  const tagMatch = lineText.match(/<(\w+[:]\w+|\w+)/);
  if (!tagMatch) return { startLine, endLine: startLine };

  const tagName = tagMatch[1];
  let depth = 1;
  for (let i = startLine; i < lines.length; i++) {
    const line = lines[i] ?? "";
    // Count opening tags of the same name (skip self-closing)
    const opens = (line.match(new RegExp(`<${tagName}[\\s>]`, "g")) || []).length;
    const selfClose = (line.match(new RegExp(`<${tagName}[^>]*/>`,"g")) || []).length;
    const closes = (line.match(new RegExp(`</${tagName}>`, "g")) || []).length;
    depth += opens - selfClose - closes;
    if (depth <= 0) {
      return { startLine, endLine: i + 1 };
    }
  }

  return { startLine, endLine: startLine };
}

export function XmlViewer() {
  const { currentXml, toggleXmlViewer, selectedElement } = useEditorStore();
  const editorRef = useRef<any>(null);
  const decorationsRef = useRef<any>(null);

  const handleEditorMount = useCallback((editor: any) => {
    editorRef.current = editor;
    decorationsRef.current = editor.createDecorationsCollection([]);
  }, []);

  // Highlight selected element in XML
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !decorationsRef.current) return;

    const elementId = selectedElement?.id;
    if (!elementId) {
      decorationsRef.current.set([]);
      return;
    }

    const range = findElementRange(currentXml, elementId);
    if (!range) {
      decorationsRef.current.set([]);
      return;
    }

    const monaco = (window as any).monaco;
    if (!monaco) return;

    decorationsRef.current.set([
      {
        range: new monaco.Range(range.startLine, 1, range.endLine, 1),
        options: {
          isWholeLine: true,
          className: "xml-highlight-line",
          overviewRuler: {
            color: "#3D5A6C44",
            position: 1,
          },
        },
      },
    ]);

    // Scroll to the highlighted range
    editor.revealLineInCenter(range.startLine);
  }, [selectedElement, currentXml]);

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
            onMount={handleEditorMount}
          />
        </Suspense>
      </div>
    </div>
  );
}
