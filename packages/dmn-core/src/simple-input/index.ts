import ValueInputCell from "./ValueInputCell.js";

// dmn-js's RulesEditor registers rule cells at 1500; we register higher so our
// operator + value input cell wins.
const RULE_CELL_PRIORITY = 2000;

class SimpleInputEditor {
  static $inject = ["components"];
  constructor(components: {
    onGetComponent(type: string, priority: number, cb: (ctx: { cellType: string }) => unknown): void;
  }) {
    components.onGetComponent("cell", RULE_CELL_PRIORITY, ({ cellType }) => {
      if (cellType === "rule") return ValueInputCell;
    });
  }
}

/**
 * dmn-js decision-table module: each input rule cell gets a Flowable-style
 * operator dropdown + value (its own operator, per column). The model stays
 * standard DMN (one FEEL unary test per input entry).
 */
export const simpleInputModule = {
  __init__: ["simpleInputEditor"],
  simpleInputEditor: ["type", SimpleInputEditor],
};
