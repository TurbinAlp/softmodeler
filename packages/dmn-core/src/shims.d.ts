/**
 * Minimal type shim for the dmn-js Modeler deep import. dmn-js does not ship
 * declarations for the `dmn-js/lib/Modeler` entry point, so we declare the
 * subset of the Manager API we rely on. The Manager-level `on`/`off` follow the
 * active view, so subscribing to `commandStack.changed` works across the DRD,
 * decision-table and literal-expression views.
 */
declare module "table-js/lib/components" {
  // table-js cell wrapper (no shipped types); used as an inferno component.
  export const Cell: unknown;
}

declare module "dmn-js-decision-table/lib/features/decision-rules/components/DecisionRulesCellEditorComponent" {
  // dmn-js's default rule-cell editor; we delegate to it for output and
  // advanced (non-simple) input cells. No shipped types.
  const DecisionRulesCellEditorComponent: unknown;
  export default DecisionRulesCellEditorComponent;
}

declare module "dmn-js/lib/Modeler" {
  interface DmnModelerOptions {
    container?: HTMLElement;
    moddleExtensions?: Record<string, unknown>;
    [key: string]: unknown;
  }

  export default class DmnModeler {
    constructor(options?: DmnModelerOptions);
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
}
