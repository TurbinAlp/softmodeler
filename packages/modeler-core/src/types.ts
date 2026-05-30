/**
 * Shared types for modeler-core.
 *
 * bpmn-js does not ship wired-up TypeScript definitions, so we declare the
 * slice of its API that this codebase actually uses. These are intentionally
 * minimal structural interfaces — enough to remove `any` from the core seams
 * (the Modeler instance and its services) without depending on bpmn-js's
 * internal (unpublished) `.d.ts` files.
 *
 * Moddle business objects remain loosely typed: moddle is dynamic by nature
 * (arbitrary extension attributes), so `BusinessObject` / `ModdleElement`
 * carry an index signature rather than pretending to know every field.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

/** A moddle business object / element. Dynamic by nature. */
export interface ModdleElement {
  $type: string;
  $parent?: ModdleElement;
  id?: string;
  name?: string;
  [key: string]: any;
}

/** Alias for the business object carried by a diagram element. */
export type BusinessObject = ModdleElement;

/** A bpmn-js / diagram-js diagram element (shape or connection). */
export interface BpmnElement {
  id: string;
  type: string;
  /** The underlying moddle business object (untyped — moddle is dynamic). */
  businessObject: BusinessObject;
  [key: string]: any;
}

/** moddle factory service. */
export interface Moddle {
  create(type: string, attrs?: Record<string, unknown>): ModdleElement;
  [key: string]: any;
}

/**
 * bpmn-js modeling service — the command-stack-safe mutation API.
 * Both methods record old values, so the change can be undone/redone.
 */
export interface Modeling {
  /** Update properties of an element's business object through the command stack. */
  updateProperties(element: BpmnElement, properties: Record<string, unknown>): void;
  /** Update properties of a (possibly nested) moddle object through the command stack. */
  updateModdleProperties(
    element: BpmnElement,
    moddleElement: ModdleElement,
    properties: Record<string, unknown>,
  ): void;
  [key: string]: any;
}

export interface EventBus {
  on(event: string, callback: (e: any) => void): void;
  off(event: string, callback: (e: any) => void): void;
  [key: string]: any;
}

export interface CommandStack {
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
  execute(command: string, context: unknown): void;
  [key: string]: any;
}

export interface ElementRegistry {
  get(id: string): BpmnElement | undefined;
  getAll(): BpmnElement[];
  [key: string]: any;
}

export interface Canvas {
  getRootElement(): BpmnElement;
  [key: string]: any;
}

/** Maps bpmn-js service names to their (minimal) types, for a typed `get`. */
export interface ModelerServices {
  eventBus: EventBus;
  commandStack: CommandStack;
  elementRegistry: ElementRegistry;
  canvas: Canvas;
  modeling: Modeling;
  moddle: Moddle;
}

/** The bpmn-js Modeler instance — the slice of its API we use. */
export interface BpmnModeler {
  /** Typed service lookup for known services. */
  get<K extends keyof ModelerServices>(name: K): ModelerServices[K];
  /** Untyped service lookup for everything else (create, elementFactory, …). */
  get<T = any>(name: string): T;
  importXML(xml: string): Promise<{ warnings: string[] }>;
  saveXML(options?: { format?: boolean }): Promise<{ xml: string }>;
  saveSVG(): Promise<{ svg: string }>;
  getDefinitions(): ModdleElement | undefined;
  destroy(): void;
  [key: string]: any;
}

/**
 * Strongly-typed accessor for a bpmn-js service.
 * Replaces the `modeler.get('…') as any` casts scattered across the app.
 */
export function getService<K extends keyof ModelerServices>(
  modeler: BpmnModeler,
  name: K,
): ModelerServices[K] {
  return modeler.get(name);
}

/** Props accepted by the SoftModelerCanvas component. */
export interface SoftModelerCanvasProps {
  /** BPMN 2.0 XML to import on mount. */
  initialXml?: string;
  /** Called whenever the diagram changes (after command stack events). Receives the latest XML. */
  onChange?: (xml: string) => void;
  /** If true the modeler is created in read-only (viewer) mode — not yet implemented, reserved. */
  readOnly?: boolean;
  /** Additional CSS class name(s) for the container div. */
  className?: string;
  /** React children rendered inside the ModelerContext provider (e.g. panels using hooks). */
  children?: React.ReactNode;
}

/** Shape returned by useCommandStack. */
export interface CommandStackState {
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
}
