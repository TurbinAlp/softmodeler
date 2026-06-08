import { useContext } from "react";
import { PropertiesPanel } from "@softmodeler/properties-panel";
import { Toast, ToastContainer } from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";
import { CanvasHostContext } from "./canvas-host-context.js";
import { useEditorStore } from "../store/editor-store.js";
import { TopBar } from "./TopBar.js";
import { TabBar } from "./TabBar.js";
import { Toolbar } from "./Toolbar.js";
import { PalettePanel } from "./PalettePanel.js";
import { ValidationPanel } from "./ValidationPanel.js";
import { XmlViewer } from "./XmlViewer.js";
import { ValidationBlockModal } from "./ValidationBlockModal.js";
import { UnsavedChangesModal } from "./UnsavedChangesModal.js";

interface LayoutProps {
  onPropertyChange: (changes: Record<string, unknown>) => void;
}

export function Layout({ onPropertyChange }: LayoutProps) {
  const {
    selectedElement,
    validationIssues,
    showXmlViewer,
    showValidationPanel,
    showPropertiesPanel,
    toasts,
    dismissToast,
    propertyRevision,
  } = useEditorStore();

  const canvasHostRef = useContext(CanvasHostContext);

  const elementIssues: ValidationIssue[] = selectedElement
    ? validationIssues.filter((i: ValidationIssue) => i.elementId === selectedElement.id)
    : [];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      {/* Top bar */}
      <div className="pointer-events-auto shrink-0">
        <TopBar />
      </div>

      {/* Main content area */}
      <div className="flex flex-1 min-h-0">
        {/* Left: Custom palette panel */}
        <div className="pointer-events-auto shrink-0 h-full">
          <PalettePanel />
        </div>

        {/* Center: tabs + canvas region + bottom panel */}
        <div className="relative flex flex-1 flex-col min-w-0">
          {/* Tab bar */}
          <div className="pointer-events-auto shrink-0">
            <TabBar />
          </div>

          {/* bpmn-js canvas host — fills the visible region between palette and
              the right-hand panels so diagram content is never occluded */}
          <div ref={canvasHostRef} className="pointer-events-auto relative flex-1 min-h-0" />

          {/* Floating canvas toolbar */}
          <Toolbar />

          {/* Bottom: Validation panel (collapsible) */}
          {showValidationPanel && (
            <div className="h-[200px] shrink-0 pointer-events-auto">
              <ValidationPanel />
            </div>
          )}
        </div>

        {/* XML Viewer panel (collapsible) */}
        {showXmlViewer && (
          <div className="w-[480px] shrink-0 pointer-events-auto">
            <XmlViewer />
          </div>
        )}

        {/* Properties panel (collapsible) */}
        {showPropertiesPanel && (
          <div className="w-[320px] shrink-0 border-l border-slate-blue-faint pointer-events-auto overflow-y-auto">
            <PropertiesPanel
              element={selectedElement}
              onPropertyChange={onPropertyChange}
              validationIssues={elementIssues}
              revision={propertyRevision}
            />
          </div>
        )}
      </div>
      {/* Modals */}
      <ValidationBlockModal />
      <UnsavedChangesModal />
      {/* Toast notifications */}
      {toasts.length > 0 && (
        <ToastContainer position="bottom-center">
          {toasts.map((t) => (
            <Toast
              key={t.id}
              variant={t.variant}
              title={t.title}
              description={t.description}
              onClose={() => dismissToast(t.id)}
            />
          ))}
        </ToastContainer>
      )}
    </div>
  );
}
