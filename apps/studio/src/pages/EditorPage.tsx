import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import {
  ModelerContext,
  useModeler,
  useSelection,
  createModeler,
  getService,
} from "@softmodeler/modeler-core";
import type { BpmnModeler } from "@softmodeler/modeler-core";
import { validate } from "@softmodeler/validators";
import { useEditorStore } from "../store/editor-store.js";
import { Layout } from "../components/Layout.js";
import { CanvasHostContext } from "../components/canvas-host-context.js";
import { applyPropertyChanges } from "../lib/property-changes.js";
import { downloadFile, patchCollapsedSubProcesses } from "../lib/export-utils.js";
import { buildProcessXml } from "../lib/default-xml.js";

/**
 * Manages multiple bpmn-js Modeler instances — one per tab.
 * Only the active tab's container is visible; each has its own commandStack.
 */
function MultiTabCanvas({ children }: { children: React.ReactNode }) {
  const containerHostRef = useRef<HTMLDivElement>(null);
  const modelersRef = useRef<Map<string, BpmnModeler>>(new Map());
  const containersRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const initedTabsRef = useRef<Set<string>>(new Set());
  const [activeModeler, setActiveModeler] = useState<BpmnModeler | null>(null);

  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);

  // Create or retrieve modeler for a tab
  const ensureModeler = useCallback((tabId: string, xml: string): BpmnModeler | null => {
    const existing = modelersRef.current.get(tabId);
    if (existing) return existing;

    const host = containerHostRef.current;
    if (!host) return null;

    // Create container div
    const container = document.createElement("div");
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.position = "absolute";
    container.style.inset = "0";
    container.style.display = "none";
    host.appendChild(container);
    containersRef.current.set(tabId, container);

    // Create modeler
    const instance = createModeler(container);

    modelersRef.current.set(tabId, instance);

    // Import XML
    void instance.importXML(xml).catch((err: unknown) => {
      console.error(`[MultiTabCanvas] Failed to import XML for tab ${tabId}:`, err);
    });

    initedTabsRef.current.add(tabId);
    return instance;
  }, []);

  // Switch active modeler when tab changes
  useEffect(() => {
    const host = containerHostRef.current;
    if (!host) return;

    const tab = tabs.find((t) => t.id === activeTabId);
    if (!tab) return;

    const modeler = ensureModeler(activeTabId, tab.xml);

    // Hide all containers, show active
    containersRef.current.forEach((el, id) => {
      el.style.display = id === activeTabId ? "block" : "none";
    });

    setActiveModeler(modeler);
  }, [activeTabId, tabs, ensureModeler]);

  // Cleanup removed tabs
  useEffect(() => {
    const tabIds = new Set(tabs.map((t) => t.id));
    for (const [id, modeler] of modelersRef.current) {
      if (!tabIds.has(id)) {
        try { modeler.destroy(); } catch { /* ignore */ }
        modelersRef.current.delete(id);
        const container = containersRef.current.get(id);
        if (container) {
          container.remove();
          containersRef.current.delete(id);
        }
        initedTabsRef.current.delete(id);
      }
    }
  }, [tabs]);

  return (
    <ModelerContext.Provider value={activeModeler}>
      <CanvasHostContext.Provider value={containerHostRef}>
        {children}
      </CanvasHostContext.Provider>
    </ModelerContext.Provider>
  );
}

/**
 * Inner component rendered inside ModelerContext.
 * Has access to all modeler hooks.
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
    bumpPropertyRevision,
  } = useEditorStore();

  // Select root Process element after XML import
  useEffect(() => {
    if (!modeler) return;
    const eventBus = getService(modeler, "eventBus");
    const handler = () => {
      try {
        const canvas = getService(modeler, "canvas");
        const root = canvas.getRootElement();
        setSelectedElement(root);
      } catch { /* ignore */ }
    };
    eventBus.on("import.done", handler);
    // Also set root immediately if already imported
    try {
      const canvas = getService(modeler, "canvas");
      const root = canvas.getRootElement();
      if (root) setSelectedElement(root);
    } catch { /* not ready */ }
    return () => eventBus.off("import.done", handler);
  }, [modeler, setSelectedElement]);

  // Sync selection to store — fall back to root Process when nothing is selected
  useEffect(() => {
    let el: any = null;
    if (Array.isArray(selectedElement)) {
      el = selectedElement[0] ?? null;
    } else {
      el = selectedElement;
    }
    if (!el && modeler) {
      try {
        const canvas = getService(modeler, "canvas");
        el = canvas.getRootElement();
      } catch { /* modeler not ready */ }
    }
    setSelectedElement(el);
  }, [selectedElement, setSelectedElement, modeler]);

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
    const eventBus = getService(modeler, "eventBus");

    const handler = () => {
      void modeler.saveXML({ format: true }).then(
        ({ xml }) => {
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

  // Force properties panel re-render when element properties change
  useEffect(() => {
    if (!modeler) return;
    const eventBus = getService(modeler, "eventBus");
    const handler = (e: any) => {
      const sel = useEditorStore.getState().selectedElement;
      if (sel && e.elements?.some((el: any) => el.id === sel.id)) {
        bumpPropertyRevision();
      }
    };
    eventBus.on("elements.changed", handler);
    return () => eventBus.off("elements.changed", handler);
  }, [modeler, bumpPropertyRevision]);

  // Run initial validation after modeler loads
  useEffect(() => {
    if (!modeler) return;
    const timer = setTimeout(runValidation, 1000);
    return () => clearTimeout(timer);
  }, [modeler, runValidation]);

  // Notify user when bpmn-js auto-replaces an element
  useEffect(() => {
    if (!modeler) return;
    const eventBus = getService(modeler, "eventBus");

    const REPLACE_REASONS: Record<string, string> = {
      "bpmn:ErrorEventDefinition": "Error Start Events can only be used inside Event Sub-Processes",
      "bpmn:EscalationEventDefinition": "Escalation Start Events can only be used inside Event Sub-Processes",
      "bpmn:CompensateEventDefinition": "Compensate Start Events can only be used inside Event Sub-Processes",
    };

    const handler = (e: any) => {
      const { oldShape, newShape } = e.context;
      if (!oldShape || !newShape) return;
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
    (changes: Record<string, unknown>) => {
      if (!modeler) return;
      const sel = useEditorStore.getState().selectedElement;
      if (!sel) return;

      try {
        applyPropertyChanges(modeler, sel, changes);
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
        const hasErrors = state.validationIssues.some((i) => i.severity === "error");
        if (hasErrors) {
          state.setValidationBlockOpen(true);
          return;
        }
        const exportName = `${state.fileName.replace(/\.(bpmn20\.xml|bpmn|xml)$/i, "")}.bpmn20.xml`;
        downloadFile(patchCollapsedSubProcesses(state.currentXml), exportName, "application/xml");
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

  // Intercept refresh shortcuts (F5, Ctrl+R, Ctrl+Shift+R) to show custom unsaved modal
  // Use capture phase so we run before bpmn-js or any other handler can stop propagation
  useEffect(() => {
    const handleRefreshKey = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      const isRefresh =
        e.key === "F5" ||
        (isCtrl && (e.key === "r" || e.key === "R"));
      if (!isRefresh) return;
      const { isDirty } = useEditorStore.getState();
      if (!isDirty) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      useEditorStore.getState().setUnsavedModalOpen(true);
    };
    window.addEventListener("keydown", handleRefreshKey, true);
    return () => window.removeEventListener("keydown", handleRefreshKey, true);
  }, []);

  // Fallback: native beforeunload for closing the browser tab (cannot be custom)
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      const { isDirty } = useEditorStore.getState();
      if (!isDirty) return;
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  return <Layout onPropertyChange={handlePropertyChange} />;
}

/**
 * The main editor page.
 * Uses MultiTabCanvas to manage one bpmn-js Modeler per tab.
 * Reads navigation state from WelcomePage to initialize the first tab.
 */
export function EditorPage() {
  const location = useLocation();
  const [ready, setReady] = useState(false);

  // Initialize first tab from navigation state before rendering the canvas
  useEffect(() => {
    if (ready) return;

    const state = location.state as {
      name?: string;
      key?: string;
      description?: string;
      modelType?: string;
      xml?: string;
      fileName?: string;
    } | null;

    if (state) {
      const store = useEditorStore.getState();

      if (state.xml && state.fileName) {
        // Import flow: update the initial tab's XML before modeler mounts
        store.renameTab(store.activeTabId, state.fileName);
        store.setFileName(state.fileName);
        // Update tab xml directly so the modeler gets it on creation
        useEditorStore.setState((s) => ({
          currentXml: state.xml,
          tabs: s.tabs.map((t) =>
            t.id === s.activeTabId ? { ...t, xml: state.xml! } : t
          ),
        }));
      } else if (state.name && state.key) {
        // Create flow: generate XML with the process name, key, and description
        const xml = buildProcessXml({
          name: state.name,
          key: state.key,
          description: state.description,
        });
        store.renameTab(store.activeTabId, state.name);
        store.setFileName(state.name);
        useEditorStore.setState((s) => ({
          currentXml: xml,
          tabs: s.tabs.map((t) =>
            t.id === s.activeTabId ? { ...t, xml } : t
          ),
        }));
      }
    }

    setReady(true);
  }, [location.state, ready]);

  if (!ready) return null;

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <MultiTabCanvas>
        <EditorShell />
      </MultiTabCanvas>
    </div>
  );
}
