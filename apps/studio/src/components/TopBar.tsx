import {
  IconButton,
  Separator,
} from "@softmodeler/ui-kit";
import { useCommandStack } from "@softmodeler/modeler-core";
import {
  Undo2,
  Redo2,
  Code,
  AlertTriangle,
  PanelRight,
} from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";
import { FileMenu } from "./FileMenu.js";

export function TopBar() {
  const { canUndo, canRedo, undo, redo } = useCommandStack();
  const {
    fileName,
    isDirty,
    validationIssues,
    showXmlViewer,
    showValidationPanel,
    showPropertiesPanel,
    toggleXmlViewer,
    toggleValidationPanel,
    togglePropertiesPanel,
  } = useEditorStore();

  const errorCount = validationIssues.filter((i) => i.severity === "error").length;
  const warningCount = validationIssues.filter((i) => i.severity === "warning").length;

  return (
    <header className="flex h-12 items-center border-b border-slate-blue-faint bg-white px-3 shrink-0">
      {/* Left: Logo + file name */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-sm font-semibold text-slate-blue whitespace-nowrap">
          SoftModeler
        </span>
        <Separator orientation="vertical" className="h-5" />
        <FileMenu />
        <Separator orientation="vertical" className="h-5" />
        <span className="truncate text-sm text-slate-blue-soft">
          {fileName}
          {isDirty && <span className="text-sage-green ml-1">*</span>}
        </span>
      </div>

      {/* Center: Undo / Redo */}
      <div className="flex flex-1 items-center justify-center gap-1">
        <IconButton
          variant="ghost"
          size="sm"
          disabled={!canUndo}
          onClick={undo}
          tooltip="Undo (Ctrl+Z)"
        >
          <Undo2 size={16} />
        </IconButton>
        <IconButton
          variant="ghost"
          size="sm"
          disabled={!canRedo}
          onClick={redo}
          tooltip="Redo (Ctrl+Y)"
        >
          <Redo2 size={16} />
        </IconButton>
      </div>

      {/* Right: toggles */}
      <div className="flex items-center gap-1 relative">
        <div className="relative">
          <IconButton
            variant={showValidationPanel ? "secondary" : "ghost"}
            size="sm"
            onClick={toggleValidationPanel}
            tooltip={`Validation (${errorCount} errors, ${warningCount} warnings)`}
          >
            <AlertTriangle size={16} />
          </IconButton>
          {(errorCount > 0 || warningCount > 0) && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white pointer-events-none">
              {errorCount + warningCount}
            </span>
          )}
        </div>

        <IconButton
          variant={showXmlViewer ? "secondary" : "ghost"}
          size="sm"
          onClick={toggleXmlViewer}
          tooltip="XML Viewer (Ctrl+E)"
        >
          <Code size={16} />
        </IconButton>

        <IconButton
          variant={showPropertiesPanel ? "secondary" : "ghost"}
          size="sm"
          onClick={togglePropertiesPanel}
          tooltip="Properties Panel"
        >
          <PanelRight size={16} />
        </IconButton>
      </div>
    </header>
  );
}
