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
import { validate } from "@softmodeler/validators";
import { useEditorStore } from "../store/editor-store.js";
import { api } from "../lib/api.js";
import { Layout } from "../components/Layout.js";
import { CanvasHostContext } from "../components/canvas-host-context.js";
import { applyPropertyChanges } from "../lib/property-changes.js";

/**
 * One bpmn-js Modeler per open BPMN tab. dmn/cmmn tabs get no modeler
 * (Layout renders a placeholder). Only the active tab's container is shown.
 */
function MultiTabCanvas({ children }: { children: React.ReactNode }) {
  const containerHostRef = useRef<HTMLDivElement>(null);
  const modelersRef = useRef<Map<string, BpmnModeler>>(new Map());
  const containersRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const [activeModeler, setActiveModeler] = useState<BpmnModeler | null>(null);

  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);

  const ensureModeler = useCallback((tabId: string, xml: string): BpmnModeler | null => {
    const existing = modelersRef.current.get(tabId);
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

    const instance = createModeler(container);
    modelersRef.current.set(tabId, instance);
    void instance.importXML(xml).catch((err: unknown) => {
      console.error(`[AppEditor] Failed to import XML for tab ${tabId}:`, err);
    });
    return instance;
  }, []);

  useEffect(() => {
    if (!containerHostRef.current) return;
    const tab = tabs.find((t) => t.id === activeTabId);
    let modeler: BpmnModeler | null = null;
    if (tab && tab.type === "bpmn") modeler = ensureModeler(activeTabId, tab.xml);
    containersRef.current.forEach((el, id) => {
      el.style.display = id === activeTabId ? "block" : "none";
    });
    setActiveModeler(modeler);
  }, [activeTabId, tabs, ensureModeler]);

  useEffect(() => {
    const tabIds = new Set(tabs.map((t) => t.id));
    for (const [id, modeler] of modelersRef.current) {
      if (!tabIds.has(id)) {
        try {
          modeler.destroy();
        } catch {
          /* ignore */
        }
        modelersRef.current.delete(id);
        containersRef.current.get(id)?.remove();
        containersRef.current.delete(id);
      }
    }
  }, [tabs]);

  return (
    <ModelerContext.Provider value={activeModeler}>
      <CanvasHostContext.Provider value={containerHostRef}>{children}</CanvasHostContext.Provider>
    </ModelerContext.Provider>
  );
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
      </MultiTabCanvas>
    </div>
  );
}
