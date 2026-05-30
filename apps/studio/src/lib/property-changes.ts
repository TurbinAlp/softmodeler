/**
 * Command-stack-safe property change handlers for the properties panel.
 *
 * The properties panel emits a flat `Record<string, unknown>` of changes.
 * Plain BPMN attributes are applied with `modeling.updateProperties`. Keys
 * prefixed with `__` need bespoke handling of nested moddle objects (event
 * definitions, extension elements, condition expressions, …).
 *
 * Every handler routes its mutation through the bpmn-js command stack
 * (`updateProperties` / `updateModdleProperties`) so that undo/redo works.
 * Direct moddle mutation (`bo.foo = x`) is intentionally avoided: it is
 * invisible to the command stack and cannot be reverted.
 *
 * Newly created moddle children still need their `$parent` set manually —
 * neither moddle's `set` nor `updateModdleProperties` does that for us.
 *
 * Moddle objects are inherently dynamic, so the moddle-traversal code here is
 * deliberately loosely typed.
 */

import { getService } from "@softmodeler/modeler-core";
import type {
  BpmnElement,
  BpmnModeler,
  Modeling,
  Moddle,
  ModdleElement,
  ElementRegistry,
} from "@softmodeler/modeler-core";

interface ChangeContext {
  sel: BpmnElement;
  bo: ModdleElement;
  modeling: Modeling;
  moddle: Moddle;
  elementRegistry: ElementRegistry;
}

type ExactHandler = (ctx: ChangeContext, value: any) => void;
type PrefixHandler = (ctx: ChangeContext, field: string, value: any) => void;

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/**
 * Returns the element's `bpmn:ExtensionElements`, creating and attaching it
 * (through the command stack) if it does not exist yet.
 */
function ensureExtensionElements(ctx: ChangeContext): ModdleElement {
  const { bo, moddle, modeling, sel } = ctx;
  let ext = bo.extensionElements as ModdleElement | undefined;
  if (!ext) {
    ext = moddle.create("bpmn:ExtensionElements", { values: [] });
    ext.$parent = bo;
    modeling.updateProperties(sel, { extensionElements: ext });
  }
  return ext;
}

/** Replace the `values` collection of an extension-elements container undoably. */
function setExtensionValues(ctx: ChangeContext, ext: ModdleElement, values: any[]): void {
  ctx.modeling.updateModdleProperties(ctx.sel, ext, { values });
}

/** All extension-element children of one or more moddle `$type`s. */
function extChildren(bo: ModdleElement, ...types: string[]): any[] {
  const values = (bo.extensionElements?.values as any[] | undefined) ?? [];
  return values.filter((e) => types.includes(e.$type));
}

function listenerChildren(bo: ModdleElement): any[] {
  return extChildren(bo, "flowable:ExecutionListener", "flowable:TaskListener");
}

/** Remove a specific child moddle object from the extension elements undoably. */
function removeExtensionChild(ctx: ChangeContext, child: any): void {
  const ext = ctx.bo.extensionElements as ModdleElement | undefined;
  const values = ext?.values as any[] | undefined;
  if (!child || !ext || !values) return;
  setExtensionValues(
    ctx,
    ext,
    values.filter((v) => v !== child),
  );
}

/**
 * Set a reference attribute (e.g. `messageRef.name`) on a moddle owner,
 * creating the referenced moddle object if it does not exist — all undoably.
 */
function setRef(
  ctx: ChangeContext,
  owner: ModdleElement,
  refField: string,
  refType: string,
  attrField: string,
  value: unknown,
): void {
  const existing = owner[refField] as ModdleElement | undefined;
  if (existing) {
    ctx.modeling.updateModdleProperties(ctx.sel, existing, { [attrField]: value });
  } else {
    const ref = ctx.moddle.create(refType, { [attrField]: value });
    ref.$parent = owner;
    ctx.modeling.updateModdleProperties(ctx.sel, owner, { [refField]: ref });
  }
}

// --- Call activity in/out parameters -------------------------------------

/** In/Out params excluding the special `variables="all"` entry. */
function callActivityParams(bo: ModdleElement, type: string): any[] {
  const values = (bo.extensionElements?.values as any[] | undefined) ?? [];
  return values.filter((e) => e.$type === type && e.variables !== "all");
}

function addCallActivityParam(ctx: ChangeContext, type: string): void {
  const ext = ensureExtensionElements(ctx);
  const param = ctx.moddle.create(type, { source: "", target: "" });
  param.$parent = ext;
  setExtensionValues(ctx, ext, [...((ext.values as any[] | undefined) ?? []), param]);
}

function updateCallActivityParam(ctx: ChangeContext, type: string, value: any): void {
  const { index, field, value: val } = value as { index: number; field: string; value: unknown };
  const param = callActivityParams(ctx.bo, type)[index];
  if (!param) return;
  ctx.modeling.updateModdleProperties(ctx.sel, param, { [field]: val });
}

function toggleAllVars(ctx: ChangeContext, type: string, enabled: unknown): void {
  const ext = ensureExtensionElements(ctx);
  const values = (ext.values as any[] | undefined) ?? [];
  const existing = values.find((e) => e.$type === type && e.variables === "all");
  if (enabled) {
    if (!existing) {
      const param = ctx.moddle.create(type, { variables: "all" });
      param.$parent = ext;
      setExtensionValues(ctx, ext, [...values, param]);
    }
  } else if (existing) {
    setExtensionValues(
      ctx,
      ext,
      values.filter((e) => e !== existing),
    );
  }
}

// ---------------------------------------------------------------------------
// Exact-match handlers
// ---------------------------------------------------------------------------

const exactHandlers: Record<string, ExactHandler> = {
  __processCategory(ctx, value) {
    ctx.modeling.updateProperties(ctx.sel, { category: value || undefined });
  },

  __documentation(ctx, value) {
    const text = value as string;
    if (text) {
      const doc = ctx.moddle.create("bpmn:Documentation", { text });
      doc.$parent = ctx.bo;
      ctx.modeling.updateProperties(ctx.sel, { documentation: [doc] });
    } else {
      ctx.modeling.updateProperties(ctx.sel, { documentation: [] });
    }
  },

  __setDefaultFlow(ctx, value) {
    const sourceRef = ctx.bo.sourceRef as ModdleElement | undefined;
    if (!sourceRef?.id) return;
    const gatewayEl = ctx.elementRegistry.get(sourceRef.id);
    if (!gatewayEl) return;
    let flow: ModdleElement | undefined;
    if (value) {
      flow = (sourceRef.outgoing as any[] | undefined)?.find((f) => f.id === value);
    }
    ctx.modeling.updateProperties(gatewayEl, { default: flow ?? undefined });
  },

  __conditionExpression(ctx, value) {
    const body = value as string;
    const { bo, moddle, modeling, sel } = ctx;
    const existing = bo.conditionExpression as ModdleElement | undefined;
    if (body) {
      if (existing) {
        modeling.updateModdleProperties(sel, existing, { body });
      } else {
        const expr = moddle.create("bpmn:FormalExpression", { body });
        expr.$parent = bo;
        modeling.updateProperties(sel, { conditionExpression: expr });
      }
    } else if (existing) {
      modeling.updateModdleProperties(sel, existing, { body: "" });
    }
  },

  __messageName(ctx, value) {
    setRef(ctx, ctx.bo, "messageRef", "bpmn:Message", "name", value);
  },

  __timerType(ctx, value) {
    const eventDef = (ctx.bo.eventDefinitions as any[] | undefined)?.[0];
    if (!eventDef) return;
    const props: Record<string, unknown> = {
      timeDate: undefined,
      timeDuration: undefined,
      timeCycle: undefined,
    };
    if (value !== "none") {
      const expr = ctx.moddle.create("bpmn:FormalExpression", { body: "" });
      expr.$parent = eventDef;
      props[value as string] = expr;
    }
    ctx.modeling.updateModdleProperties(ctx.sel, eventDef, props);
  },

  __multiInstanceType(ctx, value) {
    const { modeling, moddle, sel } = ctx;
    if (value === "none") {
      modeling.updateProperties(sel, { loopCharacteristics: undefined });
    } else {
      const loopChar = moddle.create("bpmn:MultiInstanceLoopCharacteristics", {
        isSequential: value === "sequential",
      });
      modeling.updateProperties(sel, { loopCharacteristics: loopChar });
    }
  },

  __implTypeChange(ctx, value) {
    const { newType, currentValue } = value as { newType: string; currentValue: string };
    const implFields = ["class", "expression", "delegateExpression", "type"];
    const props: Record<string, unknown> = {};
    for (const f of implFields) {
      props[f] = f === newType ? currentValue : undefined;
    }
    ctx.modeling.updateProperties(ctx.sel, props);
  },

  __addFormField(ctx, value) {
    const { enumValues, ...attrs } = value as { enumValues?: { id: string; name: string }[] };
    const ext = ensureExtensionElements(ctx);
    const fp = ctx.moddle.create("flowable:FormProperty", attrs as Record<string, unknown>);
    fp.$parent = ext;
    if (enumValues && enumValues.length > 0) {
      fp.values = enumValues.map((ev) => {
        const v = ctx.moddle.create("flowable:Value", { id: ev.id, name: ev.name });
        v.$parent = fp;
        return v;
      });
    }
    setExtensionValues(ctx, ext, [...((ext.values as any[] | undefined) ?? []), fp]);
  },

  __updateFormField(ctx, value) {
    const { index, enumValues, ...attrs } = value as {
      index: number;
      enumValues?: { id: string; name: string }[];
    };
    const fp = extChildren(ctx.bo, "flowable:FormProperty")[index];
    if (!fp) return;
    const props: Record<string, unknown> = { ...attrs };
    if (enumValues !== undefined) {
      props.values = enumValues.map((ev) => {
        const v = ctx.moddle.create("flowable:Value", { id: ev.id, name: ev.name });
        v.$parent = fp;
        return v;
      });
    }
    ctx.modeling.updateModdleProperties(ctx.sel, fp, props);
  },

  __removeFormField(ctx, value) {
    removeExtensionChild(ctx, extChildren(ctx.bo, "flowable:FormProperty")[value as number]);
  },

  __addCallActivityIn(ctx) {
    addCallActivityParam(ctx, "flowable:In");
  },
  __addCallActivityOut(ctx) {
    addCallActivityParam(ctx, "flowable:Out");
  },
  __removeCallActivityIn(ctx, value) {
    removeExtensionChild(ctx, callActivityParams(ctx.bo, "flowable:In")[value as number]);
  },
  __removeCallActivityOut(ctx, value) {
    removeExtensionChild(ctx, callActivityParams(ctx.bo, "flowable:Out")[value as number]);
  },
  __updateCallActivityIn(ctx, value) {
    updateCallActivityParam(ctx, "flowable:In", value);
  },
  __updateCallActivityOut(ctx, value) {
    updateCallActivityParam(ctx, "flowable:Out", value);
  },
  __callActivityAllVarsIn(ctx, value) {
    toggleAllVars(ctx, "flowable:In", value);
  },
  __callActivityAllVarsOut(ctx, value) {
    toggleAllVars(ctx, "flowable:Out", value);
  },

  __addListener(ctx, value) {
    const { listenerType, ...listenerProps } = value as { listenerType?: string };
    const type = listenerType ?? "flowable:ExecutionListener";
    const ext = ensureExtensionElements(ctx);
    const listener = ctx.moddle.create(type, listenerProps as Record<string, unknown>);
    listener.$parent = ext;
    setExtensionValues(ctx, ext, [...((ext.values as any[] | undefined) ?? []), listener]);
  },

  __removeListenerIndex(ctx, value) {
    removeExtensionChild(ctx, listenerChildren(ctx.bo)[value as number]);
  },

  __updateListener(ctx, value) {
    const { index, __implType, ...props } = value as {
      index: number;
      __implType?: string;
    };
    const listener = listenerChildren(ctx.bo)[index];
    if (!listener) return;
    const update: Record<string, unknown> = {};
    if (__implType) {
      // Switching implementation type: clear all, keep the current value.
      const currentVal =
        listener.class || listener.expression || listener.delegateExpression || "";
      update.class = undefined;
      update.expression = undefined;
      update.delegateExpression = undefined;
      update[__implType] = currentVal;
    }
    Object.assign(update, props);
    ctx.modeling.updateModdleProperties(ctx.sel, listener, update);
  },
};

// ---------------------------------------------------------------------------
// Prefix handlers (dynamic field name follows the prefix)
// ---------------------------------------------------------------------------

const prefixHandlers: { prefix: string; handle: PrefixHandler }[] = [
  {
    prefix: "__eventDef.",
    handle(ctx, field, value) {
      const eventDef = (ctx.bo.eventDefinitions as any[] | undefined)?.[0];
      if (!eventDef) return;

      if (field === "timeDate" || field === "timeDuration" || field === "timeCycle") {
        const timers = ["timeDate", "timeDuration", "timeCycle"];
        const existing = eventDef[field] as ModdleElement | undefined;
        const clear: Record<string, unknown> = {};
        for (const t of timers) {
          if (t !== field && eventDef[t]) clear[t] = undefined;
        }
        if (existing) {
          ctx.modeling.updateModdleProperties(ctx.sel, existing, { body: value });
          if (Object.keys(clear).length > 0) {
            ctx.modeling.updateModdleProperties(ctx.sel, eventDef, clear);
          }
        } else {
          const expr = ctx.moddle.create("bpmn:FormalExpression", { body: value });
          expr.$parent = eventDef;
          ctx.modeling.updateModdleProperties(ctx.sel, eventDef, { [field]: expr, ...clear });
        }
      } else if (field === "messageName") {
        setRef(ctx, eventDef, "messageRef", "bpmn:Message", "name", value);
      } else if (field === "signalName") {
        setRef(ctx, eventDef, "signalRef", "bpmn:Signal", "name", value);
      } else if (field === "errorCode") {
        setRef(ctx, eventDef, "errorRef", "bpmn:Error", "errorCode", value);
      } else if (field === "errorName") {
        setRef(ctx, eventDef, "errorRef", "bpmn:Error", "name", value);
      } else if (field === "escalationCode") {
        setRef(ctx, eventDef, "escalationRef", "bpmn:Escalation", "escalationCode", value);
      } else if (field === "escalationName") {
        setRef(ctx, eventDef, "escalationRef", "bpmn:Escalation", "name", value);
      }
    },
  },
  {
    prefix: "__pool.",
    handle(ctx, field, value) {
      const processRef = ctx.bo.processRef as ModdleElement | undefined;
      if (!processRef) return;
      const attrMap: Record<string, string> = {
        processId: "id",
        processName: "name",
        isExecutable: "isExecutable",
      };
      const attr = attrMap[field];
      if (!attr) return;
      ctx.modeling.updateModdleProperties(ctx.sel, processRef, { [attr]: value });
    },
  },
  {
    prefix: "__loopCharacteristics.",
    handle(ctx, field, value) {
      const mi = ctx.bo.loopCharacteristics as ModdleElement | undefined;
      if (!mi) return;
      if (field === "completionCondition") {
        const existing = mi.completionCondition as ModdleElement | undefined;
        if (value) {
          if (existing) {
            ctx.modeling.updateModdleProperties(ctx.sel, existing, { body: value });
          } else {
            const expr = ctx.moddle.create("bpmn:FormalExpression", { body: value });
            expr.$parent = mi;
            ctx.modeling.updateModdleProperties(ctx.sel, mi, { completionCondition: expr });
          }
        } else if (existing) {
          ctx.modeling.updateModdleProperties(ctx.sel, mi, { completionCondition: undefined });
        }
      } else {
        ctx.modeling.updateModdleProperties(ctx.sel, mi, { [field]: value || undefined });
      }
    },
  },
  {
    prefix: "__flowableField.",
    handle(ctx, fieldName, value) {
      const ext = ensureExtensionElements(ctx);
      const existing = ((ext.values as any[] | undefined) ?? []).find(
        (e) => e.$type === "flowable:Field" && e.name === fieldName,
      );
      if (existing) {
        ctx.modeling.updateModdleProperties(ctx.sel, existing, { string: value });
      } else {
        const fieldElem = ctx.moddle.create("flowable:Field", {
          name: fieldName,
          string: value,
        });
        fieldElem.$parent = ext;
        setExtensionValues(ctx, ext, [...((ext.values as any[] | undefined) ?? []), fieldElem]);
      }
    },
  },
];

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

/**
 * Apply a batch of property changes from the properties panel to the selected
 * element. Plain attributes go through `updateProperties`; `__`-prefixed keys
 * are dispatched to their dedicated, command-stack-safe handler.
 */
export function applyPropertyChanges(
  modeler: BpmnModeler,
  sel: BpmnElement,
  changes: Record<string, unknown>,
): void {
  const ctx: ChangeContext = {
    sel,
    bo: (sel.businessObject ?? sel) as ModdleElement,
    modeling: getService(modeler, "modeling"),
    moddle: getService(modeler, "moddle"),
    elementRegistry: getService(modeler, "elementRegistry"),
  };

  const regularProps: Record<string, unknown> = {};
  const specialEntries: [string, unknown][] = [];

  for (const [key, value] of Object.entries(changes)) {
    if (key.startsWith("__")) {
      specialEntries.push([key, value]);
    } else {
      regularProps[key] = value;
    }
  }

  if (Object.keys(regularProps).length > 0) {
    ctx.modeling.updateProperties(sel, regularProps);
  }

  for (const [key, value] of specialEntries) {
    const exact = exactHandlers[key];
    if (exact) {
      exact(ctx, value);
      continue;
    }
    const prefixed = prefixHandlers.find((p) => key.startsWith(p.prefix));
    if (prefixed) {
      prefixed.handle(ctx, key.slice(prefixed.prefix.length), value);
    }
  }
}
