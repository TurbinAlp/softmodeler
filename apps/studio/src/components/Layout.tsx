import { useContext } from "react";
import { PropertiesPanel } from "@softmodeler/properties-panel";
import { Toast, ToastContainer } from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";
import { Layers, FolderTree } from "lucide-react";
import { CanvasHostContext } from "./canvas-host-context.js";
import { useEditorStore } from "../store/editor-store.js";
import { TopBar } from "./TopBar.js";
import { TabBar } from "./TabBar.js";
import { Toolbar } from "./Toolbar.js";
import { PalettePanel } from "./PalettePanel.js";
import { DmnHitPolicyBar } from "./DmnHitPolicyBar.js";
import { DmnColumnEditor } from "./DmnColumnEditor.js";
import { ValidationPanel } from "./ValidationPanel.js";
import { XmlViewer } from "./XmlViewer.js";
import { ValidationBlockModal } from "./ValidationBlockModal.js";
import { UnsavedChangesModal } from "./UnsavedChangesModal.js";

interface LayoutProps {
  onPropertyChange: (changes: Record<string, unknown>) => void;
}

export function Layout({ onPropertyChange }: LayoutProps) {
  const {
    tabs,
    activeTabId,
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
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const isBpmn = activeTab?.type === "bpmn";
  const isDmn = activeTab?.type === "dmn";

  const elementIssues: ValidationIssue[] = selectedElement
    ? validationIssues.filter((i: ValidationIssue) => i.elementId === selectedElement.id)
    : [];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      {/* Row 1: breadcrumb top bar */}
      <div className="pointer-events-auto shrink-0">
        <TopBar />
      </div>

      {/* Row 2: actions + open-model tabs */}
      <div className="pointer-events-auto shrink-0">
        <TabBar />
      </div>

      {/* Editing area */}
      <div className="flex flex-1 min-h-0">
        {isBpmn && (
          <div className="pointer-events-auto shrink-0 h-full">
            <PalettePanel />
          </div>
        )}

        <div className="relative flex flex-1 flex-col min-w-0">
          {isDmn && <DmnHitPolicyBar />}
          {isDmn && <DmnColumnEditor />}
          <div className="pointer-events-auto relative flex-1 min-h-0">
            <div ref={canvasHostRef} className="absolute inset-0" />
            {!activeTab && <EmptyEditor />}
            {activeTab?.type === "cmmn" && <ComingSoonInline type="cmmn" />}
          </div>

          {isBpmn && <Toolbar />}

          {isBpmn && showValidationPanel && (
            <div className="h-[200px] shrink-0 pointer-events-auto">
              <ValidationPanel />
            </div>
          )}
        </div>

        {isBpmn && showXmlViewer && (
          <div className="w-[480px] shrink-0 pointer-events-auto">
            <XmlViewer />
          </div>
        )}

        {isBpmn && showPropertiesPanel && (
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

      <ValidationBlockModal />
      <UnsavedChangesModal />

      {toasts.length > 0 && (
        <ToastContainer position="bottom-center">
          {toasts.map((t) => (
            <Toast key={t.id} variant={t.variant} title={t.title} description={t.description} onClose={() => dismissToast(t.id)} />
          ))}
        </ToastContainer>
      )}
    </div>
  );
}

function EmptyEditor() {
  return (
    <div className="absolute inset-0 z-[5] flex items-center justify-center bg-off-white">
      <div className="flex max-w-[320px] flex-col items-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
          <Layers size={26} />
        </div>
        <p className="text-[14px] font-semibold text-sm-black">No model open</p>
        <p className="text-[12.5px] leading-relaxed text-slate-blue-soft">
          Use the + in the tab bar to add a diagram, or go back to the app to pick one.
        </p>
      </div>
    </div>
  );
}

function ComingSoonInline({ type }: { type: "cmmn" }) {
  const label = type === "cmmn" ? "Case (CMMN)" : "";
  return (
    <div className="absolute inset-0 z-[5] flex items-center justify-center bg-off-white">
      <div className="flex max-w-[340px] flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl text-slate-blue" style={{ background: "var(--color-slate-blue-faint)" }}>
          <FolderTree size={30} />
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[18px] font-semibold text-sm-black">{label} editor coming soon</h2>
          <p className="text-[13px] leading-relaxed text-slate-blue-soft">
            This diagram is saved in your app. Its visual editor isn't available yet.
          </p>
        </div>
      </div>
    </div>
  );
}
