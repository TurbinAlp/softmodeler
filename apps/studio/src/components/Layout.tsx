import { PropertiesPanel } from "@softmodeler/properties-panel";
import type { ValidationIssue } from "@softmodeler/validators";
import { useEditorStore } from "../store/editor-store.js";
import { TopBar } from "./TopBar.js";
import { Toolbar } from "./Toolbar.js";
import { ValidationPanel } from "./ValidationPanel.js";
import { XmlViewer } from "./XmlViewer.js";

interface LayoutProps {
  /** Callback when a property is changed in the properties panel */
  onPropertyChange: (changes: Record<string, any>) => void;
}

/**
 * Main application layout rendered as an absolute overlay on top of the bpmn-js canvas.
 *
 * Structure:
 * - Top: TopBar (48px)
 * - Center: transparent pass-through for the bpmn-js canvas (pointer-events: none)
 * - Right: PropertiesPanel (320px, collapsible) and/or XML viewer (480px, collapsible)
 * - Bottom: ValidationPanel (200px, collapsible)
 */
export function Layout({ onPropertyChange }: LayoutProps) {
  const {
    selectedElement,
    validationIssues,
    showXmlViewer,
    showValidationPanel,
    showPropertiesPanel,
  } = useEditorStore();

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
        {/* Center: canvas region + bottom panel */}
        <div className="relative flex flex-1 flex-col min-w-0">
          {/* Transparent pass-through so bpmn-js canvas receives mouse events */}
          <div className="flex-1" />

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
            />
          </div>
        )}
      </div>
    </div>
  );
}
