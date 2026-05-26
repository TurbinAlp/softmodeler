import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { ModelerContext, useModeler, useSelection, createModeler } from "@softmodeler/modeler-core";
import { validate } from "@softmodeler/validators";
import { useEditorStore } from "../store/editor-store.js";
import { Layout } from "../components/Layout.js";
import { downloadFile, patchCollapsedSubProcesses } from "../lib/export-utils.js";
import { buildProcessXml } from "../lib/default-xml.js";

/**
 * Manages multiple bpmn-js Modeler instances — one per tab.
 * Only the active tab's container is visible; each has its own commandStack.
 */
function MultiTabCanvas({ children }: { children: React.ReactNode }) {
  const containerHostRef = useRef<HTMLDivElement>(null);
  const modelersRef = useRef<Map<string, any>>(new Map());
  const containersRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const initedTabsRef = useRef<Set<string>>(new Set());
  const [activeModeler, setActiveModeler] = useState<any>(null);

  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);

  // Create or retrieve modeler for a tab
  const ensureModeler = useCallback((tabId: string, xml: string) => {
    if (modelersRef.current.has(tabId)) return modelersRef.current.get(tabId);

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
    void (instance.importXML(xml) as Promise<unknown>).catch((err: unknown) => {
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
      <div ref={containerHostRef} style={{ width: "100%", height: "100%", position: "relative" }} />
      {children}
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
    const eventBus = modeler.get("eventBus") as any;
    const handler = () => {
      try {
        const canvas = modeler.get("canvas") as any;
        const root = canvas.getRootElement();
        setSelectedElement(root);
      } catch { /* ignore */ }
    };
    eventBus.on("import.done", handler);
    // Also set root immediately if already imported
    try {
      const canvas = modeler.get("canvas") as any;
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
        const canvas = modeler.get("canvas") as any;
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

  // Force properties panel re-render when element properties change
  useEffect(() => {
    if (!modeler) return;
    const eventBus = modeler.get("eventBus") as any;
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
    const eventBus = modeler.get("eventBus");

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
    (changes: Record<string, any>) => {
      if (!modeler) return;
      const sel = useEditorStore.getState().selectedElement;
      if (!sel) return;

      try {
        const modeling = modeler.get("modeling") as any;
        const moddle = modeler.get("moddle") as any;
        const bo = sel.businessObject ?? sel;

        const regularProps: Record<string, any> = {};
        const specialKeys: Record<string, any> = {};

        for (const [key, value] of Object.entries(changes)) {
          if (key.startsWith("__")) {
            specialKeys[key] = value;
          } else {
            regularProps[key] = value;
          }
        }

        if (Object.keys(regularProps).length > 0) {
          modeling.updateProperties(sel, regularProps);
        }

        for (const [key, value] of Object.entries(specialKeys)) {
          if (key.startsWith("__eventDef.")) {
            const field = key.replace("__eventDef.", "");
            const eventDef = bo.eventDefinitions?.[0];
            if (!eventDef) continue;

            if (field === "timeDate" || field === "timeDuration" || field === "timeCycle") {
              let expr = eventDef[field];
              if (!expr) {
                expr = moddle.create("bpmn:FormalExpression", { body: value });
                eventDef[field] = expr;
              } else {
                expr.body = value;
              }
              for (const other of ["timeDate", "timeDuration", "timeCycle"]) {
                if (other !== field) eventDef[other] = undefined;
              }
            } else if (field === "messageName") {
              if (!eventDef.messageRef) {
                eventDef.messageRef = moddle.create("bpmn:Message", { name: value });
              } else {
                eventDef.messageRef.name = value;
              }
            } else if (field === "signalName") {
              if (!eventDef.signalRef) {
                eventDef.signalRef = moddle.create("bpmn:Signal", { name: value });
              } else {
                eventDef.signalRef.name = value;
              }
            } else if (field === "errorCode") {
              if (!eventDef.errorRef) {
                eventDef.errorRef = moddle.create("bpmn:Error", { errorCode: value });
              } else {
                eventDef.errorRef.errorCode = value;
              }
            } else if (field === "errorName") {
              if (!eventDef.errorRef) {
                eventDef.errorRef = moddle.create("bpmn:Error", { name: value });
              } else {
                eventDef.errorRef.name = value;
              }
            } else if (field === "escalationCode") {
              if (!eventDef.escalationRef) {
                eventDef.escalationRef = moddle.create("bpmn:Escalation", { escalationCode: value });
              } else {
                eventDef.escalationRef.escalationCode = value;
              }
            } else if (field === "escalationName") {
              if (!eventDef.escalationRef) {
                eventDef.escalationRef = moddle.create("bpmn:Escalation", { name: value });
              } else {
                eventDef.escalationRef.name = value;
              }
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__timerType") {
            const eventDef = bo.eventDefinitions?.[0];
            if (!eventDef) continue;
            eventDef.timeDate = undefined;
            eventDef.timeDuration = undefined;
            eventDef.timeCycle = undefined;
            if (value !== "none") {
              eventDef[value] = moddle.create("bpmn:FormalExpression", { body: "" });
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__processCategory") {
            bo.category = value || undefined;
            modeling.updateProperties(sel, {});
          }

          if (key === "__documentation") {
            const text = value as string;
            if (text) {
              const existingDocs = bo.documentation ?? [];
              if (existingDocs.length > 0) {
                existingDocs[0].text = text;
              } else {
                const doc = moddle.create("bpmn:Documentation", { text });
                doc.$parent = bo;
                bo.documentation = [doc];
              }
            } else {
              bo.documentation = [];
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__setDefaultFlow") {
            // Set or unset this sequence flow as the default on its source gateway
            const sourceRef = bo.sourceRef;
            if (sourceRef) {
              if (value) {
                // Find the flow element by id
                const flow = sourceRef.outgoing?.find((f: any) => f.id === value);
                if (flow) {
                  sourceRef.default = flow;
                }
              } else {
                sourceRef.default = undefined;
              }
              modeling.updateProperties(sel, {});
            }
          }

          if (key.startsWith("__pool.")) {
            const field = key.replace("__pool.", "");
            const processRef = bo.processRef;
            if (!processRef) continue;
            if (field === "processId") {
              processRef.id = value;
            } else if (field === "processName") {
              processRef.name = value;
            } else if (field === "isExecutable") {
              processRef.isExecutable = value;
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__conditionExpression") {
            const body = value as string;
            if (body) {
              if (bo.conditionExpression) {
                bo.conditionExpression.body = body;
              } else {
                const expr = moddle.create("bpmn:FormalExpression", { body });
                expr.$parent = bo;
                bo.conditionExpression = expr;
              }
            } else if (bo.conditionExpression) {
              bo.conditionExpression.body = "";
            }
            modeling.updateProperties(sel, {});
          }

          if (key.startsWith("__loopCharacteristics.")) {
            const field = key.replace("__loopCharacteristics.", "");
            const mi = bo.loopCharacteristics;
            if (!mi) continue;
            if (field === "completionCondition") {
              if (value) {
                if (mi.completionCondition) {
                  mi.completionCondition.body = value;
                } else {
                  mi.completionCondition = moddle.create("bpmn:FormalExpression", { body: value });
                  mi.completionCondition.$parent = mi;
                }
              } else if (mi.completionCondition) {
                mi.completionCondition = undefined;
              }
            } else {
              mi[field] = value || undefined;
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__implTypeChange") {
            const { newType, currentValue } = value as { newType: string; currentValue: string };
            const implFields = ["class", "expression", "delegateExpression", "type"];
            for (const f of implFields) {
              if (f === newType) {
                bo[f] = currentValue;
              } else {
                bo[f] = undefined;
              }
            }
            modeling.updateProperties(sel, {});
          }

          if (key.startsWith("__flowableField.")) {
            const fieldName = key.replace("__flowableField.", "");
            if (!bo.extensionElements) {
              bo.extensionElements = moddle.create("bpmn:ExtensionElements", { values: [] });
              bo.extensionElements.$parent = bo;
            }
            const extValues = bo.extensionElements.values ?? (bo.extensionElements.values = []);
            let fieldElem = extValues.find(
              (e: any) => e.$type === "flowable:Field" && e.name === fieldName,
            );
            if (!fieldElem) {
              fieldElem = moddle.create("flowable:Field", { name: fieldName, string: value });
              fieldElem.$parent = bo.extensionElements;
              extValues.push(fieldElem);
            } else {
              fieldElem.string = value;
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__messageName") {
            if (!bo.messageRef) {
              bo.messageRef = moddle.create("bpmn:Message", { name: value });
            } else {
              bo.messageRef.name = value;
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__multiInstanceType") {
            if (value === "none") {
              modeling.updateProperties(sel, { loopCharacteristics: undefined });
            } else {
              const isSequential = value === "sequential";
              const loopChar = moddle.create("bpmn:MultiInstanceLoopCharacteristics", {
                isSequential,
              });
              modeling.updateProperties(sel, { loopCharacteristics: loopChar });
            }
          }

          if (key === "__addFormField") {
            const { enumValues, ...attrs } = value as any;
            if (!bo.extensionElements) {
              bo.extensionElements = moddle.create("bpmn:ExtensionElements", { values: [] });
              bo.extensionElements.$parent = bo;
            }
            const fp = moddle.create("flowable:FormProperty", attrs);
            fp.$parent = bo.extensionElements;
            if (enumValues && enumValues.length > 0) {
              fp.values = enumValues.map((ev: any) => {
                const v = moddle.create("flowable:Value", { id: ev.id, name: ev.name });
                v.$parent = fp;
                return v;
              });
            }
            bo.extensionElements.values.push(fp);
            modeling.updateProperties(sel, {});
          }

          if (key === "__updateFormField") {
            const { index, enumValues, ...attrs } = value as any;
            const formProps = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === "flowable:FormProperty",
            ) ?? [];
            const fp = formProps[index];
            if (fp) {
              Object.assign(fp, attrs);
              if (enumValues !== undefined) {
                fp.values = enumValues.map((ev: any) => {
                  const v = moddle.create("flowable:Value", { id: ev.id, name: ev.name });
                  v.$parent = fp;
                  return v;
                });
              }
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__removeFormField") {
            const formProps = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === "flowable:FormProperty",
            ) ?? [];
            const toRemove = formProps[value as number];
            if (toRemove && bo.extensionElements?.values) {
              const idx = bo.extensionElements.values.indexOf(toRemove);
              if (idx >= 0) bo.extensionElements.values.splice(idx, 1);
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__addCallActivityIn" || key === "__addCallActivityOut") {
            if (!bo.extensionElements) {
              bo.extensionElements = moddle.create("bpmn:ExtensionElements", { values: [] });
              bo.extensionElements.$parent = bo;
            }
            const paramType = key === "__addCallActivityIn"
              ? "flowable:In" : "flowable:Out";
            const param = moddle.create(paramType, { source: "", target: "" });
            param.$parent = bo.extensionElements;
            bo.extensionElements.values.push(param);
            modeling.updateProperties(sel, {});
          }

          if (key === "__removeCallActivityIn" || key === "__removeCallActivityOut") {
            const paramType = key === "__removeCallActivityIn"
              ? "flowable:In" : "flowable:Out";
            const params = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === paramType && e.variables !== "all",
            ) ?? [];
            const toRemove = params[value as number];
            if (toRemove && bo.extensionElements?.values) {
              const idx = bo.extensionElements.values.indexOf(toRemove);
              if (idx >= 0) bo.extensionElements.values.splice(idx, 1);
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__updateCallActivityIn" || key === "__updateCallActivityOut") {
            const { index, field, value: val } = value as any;
            const paramType = key === "__updateCallActivityIn"
              ? "flowable:In" : "flowable:Out";
            const params = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === paramType && e.variables !== "all",
            ) ?? [];
            if (params[index]) {
              params[index][field] = val;
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__callActivityAllVarsIn" || key === "__callActivityAllVarsOut") {
            const paramType = key === "__callActivityAllVarsIn"
              ? "flowable:In" : "flowable:Out";
            if (!bo.extensionElements) {
              bo.extensionElements = moddle.create("bpmn:ExtensionElements", { values: [] });
              bo.extensionElements.$parent = bo;
            }
            const extValues = bo.extensionElements.values ?? (bo.extensionElements.values = []);
            const existing = extValues.findIndex(
              (e: any) => e.$type === paramType && e.variables === "all",
            );
            if (value) {
              if (existing < 0) {
                const param = moddle.create(paramType, { variables: "all" });
                param.$parent = bo.extensionElements;
                extValues.push(param);
              }
            } else {
              if (existing >= 0) extValues.splice(existing, 1);
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__addListener") {
            const { listenerType, ...listenerProps } = value as any;
            const type = listenerType ?? "flowable:ExecutionListener";
            if (!bo.extensionElements) {
              bo.extensionElements = moddle.create("bpmn:ExtensionElements", { values: [] });
              bo.extensionElements.$parent = bo;
            }
            const listener = moddle.create(type, listenerProps);
            listener.$parent = bo.extensionElements;
            bo.extensionElements.values.push(listener);
            modeling.updateProperties(sel, {});
          }

          if (key === "__removeListenerIndex") {
            const listeners = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === "flowable:ExecutionListener" || e.$type === "flowable:TaskListener",
            ) ?? [];
            const toRemove = listeners[value as number];
            if (toRemove && bo.extensionElements?.values) {
              const idx = bo.extensionElements.values.indexOf(toRemove);
              if (idx >= 0) bo.extensionElements.values.splice(idx, 1);
            }
            modeling.updateProperties(sel, {});
          }

          if (key === "__updateListener") {
            const { index, __implType, ...props } = value as any;
            const listeners = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === "flowable:ExecutionListener" || e.$type === "flowable:TaskListener",
            ) ?? [];
            const listener = listeners[index];
            if (listener) {
              if (__implType) {
                // Switching implementation type: clear all, keep current value
                const currentVal = listener.class || listener.expression || listener.delegateExpression || "";
                listener.class = undefined;
                listener.expression = undefined;
                listener.delegateExpression = undefined;
                listener[__implType] = currentVal;
              }
              Object.assign(listener, props);
            }
            modeling.updateProperties(sel, {});
          }
        }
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
