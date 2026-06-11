import type { DmnModeler } from "./types.js";

export interface HitPolicyState {
  hitPolicy: string;
  aggregation?: string;
}

type Viewer = { get(name: string): unknown } | undefined;

/** Read the active decision table's hit policy + aggregation (safe). */
export function getHitPolicy(modeler: DmnModeler): HitPolicyState {
  try {
    const viewer = modeler.getActiveViewer() as Viewer;
    const sheet = viewer?.get("sheet") as { getRoot(): { businessObject?: { hitPolicy?: string; aggregation?: string } } } | undefined;
    const bo = sheet?.getRoot()?.businessObject;
    return { hitPolicy: bo?.hitPolicy ?? "UNIQUE", aggregation: bo?.aggregation ?? undefined };
  } catch {
    return { hitPolicy: "UNIQUE" };
  }
}

/**
 * Set the active decision table's hit policy (and aggregation for COLLECT —
 * pass undefined for the plain list / other policies), via dmn-js modeling.
 */
export function setHitPolicy(modeler: DmnModeler, hitPolicy: string, aggregation?: string): void {
  const viewer = modeler.getActiveViewer() as Viewer;
  const modeling = viewer?.get("modeling") as
    | { editHitPolicy(hitPolicy: string, aggregation?: string): void }
    | undefined;
  modeling?.editHitPolicy(hitPolicy, aggregation || undefined);
}
