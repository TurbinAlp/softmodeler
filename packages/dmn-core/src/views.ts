import type { DmnModeler } from "./types.js";

interface DmnViewLike {
  type: string;
}

/**
 * Open the model's editable decision view directly (Flowable Enterprise style),
 * skipping the DRD overview. Only auto-opens when there is exactly one editable
 * view (decision table or literal expression) — the common single-decision
 * case. With multiple decisions it leaves the DRD active so the graph stays
 * navigable. Never throws.
 */
export async function openEditableView(modeler: DmnModeler): Promise<void> {
  const views = modeler.getViews() as DmnViewLike[];
  const editable = views.filter(
    (v) => v.type === "decisionTable" || v.type === "literalExpression",
  );
  if (editable.length !== 1) return;
  try {
    await modeler.open(editable[0]);
  } catch {
    /* keep whatever view dmn-js opened */
  }
}
