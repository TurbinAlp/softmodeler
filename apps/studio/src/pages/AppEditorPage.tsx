import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ModelerContext,
  useModeler,
  useSelection,
  createModeler,
  getService,
} from "@softmodeler/modeler-core";
import type { BpmnModeler } from "@softmodeler/modeler-core";
import { DmnModelerContext, useDmnModeler, createDmnModeler, openEditableView } from "@softmodeler/dmn-core";
import type { DmnModeler } from "@softmodeler/dmn-core";
import { validate } from "@softmodeler/validators";
import { useEditorStore } from "../store/editor-store.js";
import { api } from "../lib/api.js";
import { Layout } from "../components/Layout.js";
import { CanvasHostContext } from "../components/canvas-host-context.js";
import { applyPropertyChanges } from "../lib/property-changes.js";

/**
 * One modeler per open tab: a bpmn-js Modeler for BPMN tabs, a dmn-js Modeler
 * for DMN tabs (each kept alive across tab switches). cmmn tabs get no modeler
 * (Layout renders a placeholder). Only the active tab's container is shown.
 */
function MultiTabCanvas({ children }: { children: React.ReactNode }) {
  const containerHostRef = useRef<HTMLDivElement>(null);
  const bpmnModelersRef = useRef<Map<string, BpmnModeler>>(new Map());
  const dmnModelersRef = useRef<Map<string, DmnModeler>>(new Map());
  const containersRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const [activeModeler, setActiveModeler] = useState<BpmnModeler | null>(null);
  const [activeDmnModeler, setActiveDmnModeler] = useState<DmnModeler | null>(null);

  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);

  const ensureContainer = useCallback((tabId: string): HTMLDivElement | null => {
    const existing = containersRef.current.get(tabId);
    if (existing) return existing;
    const host = containerHostRef.current;
    if (!host) return null;
    const container = document.createElement("div");
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.position = "absolute";
    container.style.inset = "0";
    container.style.display = "none";
    host.appendChild(container);
    containersRef.current.set(tabId, container);
    return container;
  }, []);

  const ensureBpmnModeler = useCallback(
    (tabId: string, xml: string): BpmnModeler | null => {
      const existing = bpmnModelersRef.current.get(tabId);
      if (existing) return existing;
      const container = ensureContainer(tabId);
      if (!container) return null;
      const instance = createModeler(container);
      bpmnModelersRef.current.set(tabId, instance);
      void instance.importXML(xml).catch((err: unknown) => {
        console.error(`[AppEditor] Failed to import BPMN XML for tab ${tabId}:`, err);
      });
      return instance;
    },
    [ensureContainer],
  );

  const ensureDmnModeler = useCallback(
    (tabId: string, xml: string): DmnModeler | null => {
      const existing = dmnModelersRef.current.get(tabId);
      if (existing) return existing;
      const container = ensureContainer(tabId);
      if (!container) return null;
      const instance = createDmnModeler(container);
      dmnModelersRef.current.set(tabId, instance);
      void instance
        .importXML(xml)
        // Open the decision table straight away (Flowable-style), skipping the DRD.
        .then(() => openEditableView(instance))
        .catch((err: unknown) => {
          console.error(`[AppEditor] Failed to import DMN XML for tab ${tabId}:`, err);
        });
      return instance;
    },
    [ensureContainer],
  );

  useEffect(() => {
    if (!containerHostRef.current) return;
    const tab = tabs.find((t) => t.id === activeTabId);
    let bpmn: BpmnModeler | null = null;
    let dmn: DmnModeler | null = null;
    if (tab?.type === "bpmn") bpmn = ensureBpmnModeler(activeTabId, tab.xml);
    else if (tab?.type === "dmn") dmn = ensureDmnModeler(activeTabId, tab.xml);
    containersRef.current.forEach((el, id) => {
      el.style.display = id === activeTabId ? "block" : "none";
    });
    setActiveModeler(bpmn);
    setActiveDmnModeler(dmn);
  }, [activeTabId, tabs, ensureBpmnModeler, ensureDmnModeler]);

  useEffect(() => {
    const tabIds = new Set(tabs.map((t) => t.id));
    const destroyRemoved = <T extends { destroy: () => void }>(map: Map<string, T>) => {
      for (const [id, modeler] of map) {
        if (tabIds.has(id)) continue;
        try {
          modeler.destroy();
        } catch {
          /* ignore */
        }
        map.delete(id);
        containersRef.current.get(id)?.remove();
        containersRef.current.delete(id);
      }
    };
    destroyRemoved(bpmnModelersRef.current);
    destroyRemoved(dmnModelersRef.current);
  }, [tabs]);

  return (
    <ModelerContext.Provider value={activeModeler}>
      <DmnModelerContext.Provider value={activeDmnModeler}>
        <CanvasHostContext.Provider value={containerHostRef}>{children}</CanvasHostContext.Provider>
      </DmnModelerContext.Provider>
    </ModelerContext.Provider>
  );
}

/**
 * Bridges dmn-js edits into the editor store. dmn-js's Manager-level
 * `commandStack.changed` follows the active view (DRD / table / literal), so
 * one subscription covers every edit. Renders nothing.
 */
function DmnEditorBridge() {
  const dmnModeler = useDmnModeler();
  const setCurrentXml = useEditorStore((s) => s.setCurrentXml);

  useEffect(() => {
    if (!dmnModeler) return;
    const handler = () => {
      void dmnModeler.saveXML({ format: true }).then(
        ({ xml }) => setCurrentXml(xml),
        (err: unknown) => console.error("[AppEditor] Failed to save DMN XML:", err),
      );
    };
    dmnModeler.on("commandStack.changed", handler);
    return () => dmnModeler.off("commandStack.changed", handler);
  }, [dmnModeler, setCurrentXml]);

  return null;
}

function EditorShell() {
  const modeler = useModeler();
  const selectedElement = useSelection();
  const { setCurrentXml, setSelectedElement, setValidationIssues, bumpPropertyRevision } =
    useEditorStore();

  useEffect(() => {
    if (!modeler) return;
    const eventBus = getService(modeler, "eventBus");
    const handler = () => {
      try {
        setSelectedElement(getService(modeler, "canvas").getRootElement());
      } catch {
        /* ignore */
      }
    };
    eventBus.on("import.done", handler);
    try {
      const root = getService(modeler, "canvas").getRootElement();
      if (root) setSelectedElement(root);
    } catch {
      /* not ready */
    }
    return () => eventBus.off("import.done", handler);
  }, [modeler, setSelectedElement]);

  useEffect(() => {
    let el: any = Array.isArray(selectedElement) ? (selectedElement[0] ?? null) : selectedElement;
    if (!el && modeler) {
      try {
        el = getService(modeler, "canvas").getRootElement();
      } catch {
        /* not ready */
      }
    }
    setSelectedElement(el);
  }, [selectedElement, setSelectedElement, modeler]);

  const validationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runValidation = useCallback(() => {
    if (!modeler) return;
    try {
      const definitions = modeler.getDefinitions();
      if (definitions) setValidationIssues(validate(definitions));
    } catch {
      /* not ready */
    }
  }, [modeler, setValidationIssues]);

  useEffect(() => {
    if (!modeler) return;
    const eventBus = getService(modeler, "eventBus");
    const handler = () => {
      void modeler.saveXML({ format: true }).then(
        ({ xml }) => {
          setCurrentXml(xml);
          if (validationTimerRef.current) clearTimeout(validationTimerRef.current);
          validationTimerRef.current = setTimeout(runValidation, 500);
        },
        (err: unknown) => console.error("[AppEditor] Failed to save XML:", err),
      );
    };
    eventBus.on("commandStack.changed", handler);
    return () => {
      eventBus.off("commandStack.changed", handler);
      if (validationTimerRef.current) clearTimeout(validationTimerRef.current);
    };
  }, [modeler, setCurrentXml, runValidation]);

  useEffect(() => {
    if (!modeler) return;
    const eventBus = getService(modeler, "eventBus");
    const handler = (e: any) => {
      const sel = useEditorStore.getState().selectedElement;
      if (sel && e.elements?.some((el: any) => el.id === sel.id)) bumpPropertyRevision();
    };
    eventBus.on("elements.changed", handler);
    return () => eventBus.off("elements.changed", handler);
  }, [modeler, bumpPropertyRevision]);

  useEffect(() => {
    if (!modeler) return;
    const timer = setTimeout(runValidation, 1000);
    return () => clearTimeout(timer);
  }, [modeler, runValidation]);

  const handlePropertyChange = useCallback(
    (changes: Record<string, unknown>) => {
      if (!modeler) return;
      const sel = useEditorStore.getState().selectedElement;
      if (!sel) return;
      try {
        applyPropertyChanges(modeler, sel, changes);
      } catch (err) {
        console.error("[AppEditor] Failed to update properties:", err);
      }
    },
    [modeler],
  );

  // Ctrl+E toggles the XML viewer (export/save handled via the toolbar)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "e") {
        e.preventDefault();
        useEditorStore.getState().toggleXmlViewer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <Layout onPropertyChange={handlePropertyChange} />;
}

/**
 * App-scoped BPMN editor: shows the app breadcrumb and the app's open models as
 * tabs. Reads :appId/:modelId from the URL; edits auto-persist to the apps-store.
 */
export function AppEditorPage() {
  const { appId, modelId } = useParams();
  const navigate = useNavigate();
  const openApp = useEditorStore((s) => s.openApp);
  const openModel = useEditorStore((s) => s.openModel);
  const currentAppId = useEditorStore((s) => s.currentAppId);
  const [status, setStatus] = useState<"loading" | "ok" | "missing">("loading");

  // Bind the session to this app + verify it exists.
  useEffect(() => {
    if (!appId) return;
    let alive = true;
    setStatus("loading");
    if (currentAppId !== appId) openApp(appId);
    api
      .getApp(appId)
      .then(() => alive && setStatus("ok"))
      .catch(() => alive && setStatus("missing"));
    return () => {
      alive = false;
    };
    // currentAppId intentionally omitted: openApp should run only on appId change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId, openApp]);

  // Open the routed model as a tab once the app is confirmed.
  useEffect(() => {
    if (status === "ok" && appId && modelId) void openModel(appId, modelId);
  }, [status, appId, modelId, openModel]);

  useEffect(() => {
    if (status === "missing") navigate("/app", { replace: true });
  }, [status, navigate]);

  if (status === "loading") {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-off-white">
        <p className="text-[13px] text-slate-blue-soft">Loading…</p>
      </div>
    );
  }
  if (status === "missing") return null;

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <MultiTabCanvas key={appId}>
        <EditorShell />
        <DmnEditorBridge />
      </MultiTabCanvas>
    </div>
  );
}
