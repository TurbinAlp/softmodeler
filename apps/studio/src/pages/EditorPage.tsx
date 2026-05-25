import { useCallback, useEffect, useRef } from "react";
import {
  SoftModelerCanvas,
  useModeler,
  useSelection,
} from "@softmodeler/modeler-core";
import { validate } from "@softmodeler/validators";
import { useEditorStore } from "../store/editor-store.js";
import { DEFAULT_XML } from "../lib/default-xml.js";
import { Layout } from "../components/Layout.js";
import { downloadFile } from "../lib/export-utils.js";

/**
 * Inner component rendered as a child of SoftModelerCanvas.
 * Has access to all modeler hooks via ModelerContext.
 */
function EditorShell() {
  const modeler = useModeler();
  const selectedElement = useSelection();
  const {
    setCurrentXml,
    setSelectedElement,
    setValidationIssues,
    markClean,
    toggleXmlViewer,
    addToast,
  } = useEditorStore();

  // Sync selection to store
  useEffect(() => {
    if (Array.isArray(selectedElement)) {
      setSelectedElement(selectedElement[0] ?? null);
    } else {
      setSelectedElement(selectedElement);
    }
  }, [selectedElement, setSelectedElement]);

  // Debounced validation
  const validationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runValidation = useCallback(() => {
    if (!modeler) return;
    try {
      const definitions = modeler.getDefinitions();
      if (definitions) {
        const issues = validate(definitions);
        setValidationIssues(issues);
      }
    } catch {
      // Definitions may not be available yet
    }
  }, [modeler, setValidationIssues]);

  // Subscribe to commandStack.changed to capture XML changes
  useEffect(() => {
    if (!modeler) return;
    const eventBus = modeler.get("eventBus");

    const handler = () => {
      void (modeler.saveXML({ format: true }) as Promise<{ xml: string }>).then(
        ({ xml }: { xml: string }) => {
          setCurrentXml(xml);

          // Debounce validation
          if (validationTimerRef.current) {
            clearTimeout(validationTimerRef.current);
          }
          validationTimerRef.current = setTimeout(runValidation, 500);
        },
        (err: unknown) => console.error("[EditorPage] Failed to save XML:", err),
      );
    };

    eventBus.on("commandStack.changed", handler);
    return () => {
      eventBus.off("commandStack.changed", handler);
      if (validationTimerRef.current) {
        clearTimeout(validationTimerRef.current);
      }
    };
  }, [modeler, setCurrentXml, runValidation]);

  // Run initial validation after modeler loads
  useEffect(() => {
    if (!modeler) return;
    // Small delay to ensure XML is imported
    const timer = setTimeout(runValidation, 1000);
    return () => clearTimeout(timer);
  }, [modeler, runValidation]);

  // Notify user when bpmn-js auto-replaces an element (e.g. Error Start Event in regular process)
  useEffect(() => {
    if (!modeler) return;
    const eventBus = modeler.get("eventBus");

    const REPLACE_REASONS: Record<string, string> = {
      "bpmn:ErrorEventDefinition": "Error Start Events can only be used inside Event Sub-Processes",
      "bpmn:EscalationEventDefinition": "Escalation Start Events can only be used inside Event Sub-Processes",
      "bpmn:CompensateEventDefinition": "Compensate Start Events can only be used inside Event Sub-Processes",
    };

    const handler = (e: any) => {
      const { oldShape, newShape } = e.context;
      if (!oldShape || !newShape) return;
      // Detect when a typed start event was replaced with a plain one
      const oldBo = oldShape.businessObject;
      const newBo = newShape.businessObject;
      if (oldBo?.$type === "bpmn:StartEvent" && newBo?.$type === "bpmn:StartEvent") {
        const oldDefs = oldBo.eventDefinitions || [];
        const newDefs = newBo.eventDefinitions || newBo.get?.("eventDefinitions") || [];
        if (oldDefs.length > 0 && newDefs.length === 0) {
          const defType = oldDefs[0]?.$type as string;
          const reason = REPLACE_REASONS[defType] ||
            `This typed Start Event was converted to a plain Start Event (not valid in this context)`;
          addToast({ variant: "info", title: "Element replaced", description: reason });
        }
      }
    };

    eventBus.on("commandStack.shape.replace.postExecute", handler);
    return () => eventBus.off("commandStack.shape.replace.postExecute", handler);
  }, [modeler, addToast]);

  // Handle property changes from the properties panel
  const handlePropertyChange = useCallback(
    (changes: Record<string, any>) => {
      if (!modeler) return;
      const sel = useEditorStore.getState().selectedElement;
      if (!sel) return;
      try {
        const modeling = modeler.get("modeling");
        modeling.updateProperties(sel, changes);
      } catch (err) {
        console.error("[EditorPage] Failed to update properties:", err);
      }
    },
    [modeler],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && e.key === "s") {
        e.preventDefault();
        const state = useEditorStore.getState();
        downloadFile(state.currentXml, state.fileName, "application/xml");
        markClean();
      }

      if (isCtrl && e.key === "e") {
        e.preventDefault();
        toggleXmlViewer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [markClean, toggleXmlViewer]);

  return <Layout onPropertyChange={handlePropertyChange} />;
}

/**
 * The main editor page.
 *
 * SoftModelerCanvas produces this DOM:
 *   <div class="..." style="width:100%;height:100%">  ← bpmn-js container
 *   <!-- children follow as siblings inside the Context.Provider -->
 *
 * We wrap it in a relative container so EditorShell (rendered inside Layout)
 * can overlay the canvas with an absolute-positioned UI shell.
 */
export function EditorPage() {
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <SoftModelerCanvas initialXml={DEFAULT_XML} className="absolute inset-0">
        <EditorShell />
      </SoftModelerCanvas>
    </div>
  );
}
