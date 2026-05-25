/**
 * Shared types for modeler-core.
 *
 * bpmn-js does not ship comprehensive TypeScript definitions.
 * We use `any` for the Modeler instance and related internal services,
 * and provide thin wrapper types where useful.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BpmnModeler = any;

/** A bpmn-js shape / connection element from the element registry. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BpmnElement = any;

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
