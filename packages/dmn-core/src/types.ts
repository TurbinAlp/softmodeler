/**
 * The subset of the dmn-js Modeler (Manager) API the studio relies on. Declared
 * as an explicit interface — rather than `InstanceType` of the ambient module
 * shim — so the types survive across the package boundary into consumers.
 *
 * The Manager-level `on`/`off` follow the active view, so subscribing to
 * `commandStack.changed` covers edits across the DRD, decision-table and
 * literal-expression views.
 */
export interface DmnModeler {
  importXML(xml: string): Promise<{ warnings: unknown[] }>;
  saveXML(options?: { format?: boolean }): Promise<{ xml: string }>;
  on(event: string, callback: (...args: unknown[]) => void): void;
  off(event: string, callback?: (...args: unknown[]) => void): void;
  getActiveViewer(): unknown;
  getActiveView(): unknown;
  getViews(): unknown[];
  open(view: unknown): Promise<{ warnings: unknown[] }>;
  destroy(): void;
}
