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
    bumpPropertyRevision,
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
        const modeling = modeler.get("modeling") as any;
        const moddle = modeler.get("moddle") as any;
        const bo = sel.businessObject ?? sel;

        // Separate regular properties from special __ prefixed ones
        const regularProps: Record<string, any> = {};
        const specialKeys: Record<string, any> = {};

        for (const [key, value] of Object.entries(changes)) {
          if (key.startsWith("__")) {
            specialKeys[key] = value;
          } else {
            regularProps[key] = value;
          }
        }

        // Apply regular properties via modeling API
        if (Object.keys(regularProps).length > 0) {
          modeling.updateProperties(sel, regularProps);
        }

        // Handle special __ prefixed keys
        for (const [key, value] of Object.entries(specialKeys)) {
          // --- Event definition fields ---
          if (key.startsWith("__eventDef.")) {
            const field = key.replace("__eventDef.", "");
            const eventDef = bo.eventDefinitions?.[0];
            if (!eventDef) continue;

            if (field === "timeDate" || field === "timeDuration" || field === "timeCycle") {
              // Create or update a FormalExpression body
              let expr = eventDef[field];
              if (!expr) {
                expr = moddle.create("bpmn:FormalExpression", { body: value });
                eventDef[field] = expr;
              } else {
                expr.body = value;
              }
              // Clear the other timer fields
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
            // Trigger a visual update
            modeling.updateProperties(sel, {});
          }

          // --- Timer type change ---
          if (key === "__timerType") {
            const eventDef = bo.eventDefinitions?.[0];
            if (!eventDef) continue;
            // Clear all timer sub-elements
            eventDef.timeDate = undefined;
            eventDef.timeDuration = undefined;
            eventDef.timeCycle = undefined;
            // Create the selected one with empty body
            if (value !== "none") {
              eventDef[value] = moddle.create("bpmn:FormalExpression", { body: "" });
            }
            modeling.updateProperties(sel, {});
          }

          // --- Documentation ---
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

          // --- Condition expression ---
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

          // --- Loop characteristics sub-properties ---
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

          // --- Implementation type change (clear old, set new) ---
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

          // --- Flowable extension fields (HTTP, Mail, DMN, Camel tasks) ---
          if (key.startsWith("__flowableField.")) {
            const fieldName = key.replace("__flowableField.", "");
            // Ensure extensionElements exists
            if (!bo.extensionElements) {
              bo.extensionElements = moddle.create("bpmn:ExtensionElements", { values: [] });
              bo.extensionElements.$parent = bo;
            }
            const extValues = bo.extensionElements.values ?? (bo.extensionElements.values = []);
            // Find or create the flowable:field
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

          // --- Message task name ---
          if (key === "__messageName") {
            // For Send/Receive tasks, set messageRef
            if (!bo.messageRef) {
              bo.messageRef = moddle.create("bpmn:Message", { name: value });
            } else {
              bo.messageRef.name = value;
            }
            modeling.updateProperties(sel, {});
          }

          // --- Multi-instance type ---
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

          // --- Form fields (flowable:FormProperty) ---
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

          // --- Call Activity in/out parameters ---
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
              (e: any) => e.$type === paramType,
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
              (e: any) => e.$type === paramType,
            ) ?? [];
            if (params[index]) {
              params[index][field] = val;
            }
            modeling.updateProperties(sel, {});
          }

          // --- Listeners ---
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
            const { index, ...props } = value as any;
            const listeners = bo.extensionElements?.values?.filter(
              (e: any) => e.$type === "flowable:ExecutionListener" || e.$type === "flowable:TaskListener",
            ) ?? [];
            if (listeners[index]) {
              Object.assign(listeners[index], props);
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
