import ValueInputCell from "./ValueInputCell.js";
import { OperatorHeaderCell, OperatorBodyCell } from "./OperatorColumn.js";

// dmn-js's RulesEditor registers rule cells at 1500; we register higher so our
// value-only input cell wins.
const RULE_CELL_PRIORITY = 2000;
// The rule-index cell sits in 'before-rule-cells' at the default priority; ours
// is lower so the operator column renders just after the index column.
const OPERATOR_BODY_PRIORITY = 750;

type CellContext = { cellType: string };

class SimpleInputEditor {
  static $inject = ["components"];
  constructor(components: {
    onGetComponent(type: string, priorityOrCb: number | ((ctx: CellContext) => unknown), cb?: (ctx: CellContext) => unknown): void;
  }) {
    // Value-only editing for input rule cells.
    components.onGetComponent("cell", RULE_CELL_PRIORITY, ({ cellType }) => {
      if (cellType === "rule") return ValueInputCell;
    });
    // Independent operator column: header (after the index column, before inputs)
    // and a body cell per rule row.
    components.onGetComponent("cell", ({ cellType }) => {
      if (cellType === "before-label-cells") return OperatorHeaderCell;
    });
    components.onGetComponent("cell", OPERATOR_BODY_PRIORITY, ({ cellType }) => {
      if (cellType === "before-rule-cells") return OperatorBodyCell;
    });
  }
}

/**
 * dmn-js decision-table module: gives input entries a Flowable-style operator
 * dropdown in its own column, with value-only input cells. The model stays
 * standard DMN (each input entry is one FEEL unary test).
 */
export const simpleInputModule = {
  __init__: ["simpleInputEditor"],
  simpleInputEditor: ["type", SimpleInputEditor],
};
