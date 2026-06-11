import OperatorInputCell from "./OperatorInputCell.js";

// dmn-js's own RulesEditor registers the cell component at priority 1500; we
// register higher so our operator editor wins for rule cells.
const PRIORITY = 2000;

class SimpleInputEditor {
  static $inject = ["components"];
  constructor(components: {
    onGetComponent(
      type: string,
      priority: number,
      cb: (context: { cellType: string }) => unknown,
    ): void;
  }) {
    components.onGetComponent("cell", PRIORITY, ({ cellType }) => {
      if (cellType === "rule") return OperatorInputCell;
    });
  }
}

/**
 * dmn-js decision-table module that swaps rule-cell editing for a Flowable-style
 * operator dropdown + value (input entries). Add to the Modeler via
 * `decisionTable.additionalModules`.
 */
export const simpleInputModule = {
  __init__: ["simpleInputEditor"],
  simpleInputEditor: ["type", SimpleInputEditor],
};
