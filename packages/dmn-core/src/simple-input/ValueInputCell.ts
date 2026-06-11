import { Component } from "inferno";
import { createElement } from "inferno-create-element";
import { Cell } from "table-js/lib/components";
import DecisionRulesCellEditorComponent from "dmn-js-decision-table/lib/features/decision-rules/components/DecisionRulesCellEditorComponent";
import { parseUnaryTest, composeUnaryTest, type SimpleOperator } from "./feel.js";

interface CellProps {
  cell: { id: string; businessObject: { $type?: string; text?: string } };
  row: { id: string };
  col: { id: string };
  rowIndex: number;
  colIndex: number;
}

interface ValueState {
  value: string;
}

function isInputEntry(cell: CellProps["cell"]): boolean {
  const t = cell?.businessObject?.$type;
  return typeof t === "string" && /UnaryTests$/.test(t);
}

/**
 * Input rule cell rendered as value-only — the operator now lives in its own
 * column (see OperatorColumn). Output cells and input expressions too complex
 * for simple mode fall back to dmn-js's default FEEL editor. The cell still
 * stores a single FEEL unary test (operator + value composed), so the model
 * stays standard DMN.
 */
export default class ValueInputCell extends Component<CellProps, ValueState> {
  private _modeling: { editCell(bo: unknown, value: string): void } | undefined;
  private _changeSupport:
    | {
        onElementsChanged(id: string, cb: () => void): void;
        offElementsChanged(id: string, cb: () => void): void;
      }
    | undefined;

  constructor(props: CellProps, context: unknown) {
    super(props, context);
    const parsed = parseUnaryTest(props.cell?.businessObject?.text);
    this.state = { value: parsed ? parsed.value : "" };
    this.onElementsChanged = this.onElementsChanged.bind(this);
    this.onInput = this.onInput.bind(this);
    this.onBlur = this.onBlur.bind(this);
  }

  componentWillMount(): void {
    const ctx = this.context as {
      injector: { get(name: string): unknown };
      changeSupport: ValueInputCell["_changeSupport"];
    };
    this._modeling = ctx.injector.get("modeling") as ValueInputCell["_modeling"];
    this._changeSupport = ctx.changeSupport;
    this._changeSupport!.onElementsChanged(this.props.cell.id, this.onElementsChanged);
  }

  componentWillUnmount(): void {
    this._changeSupport!.offElementsChanged(this.props.cell.id, this.onElementsChanged);
  }

  onElementsChanged(): void {
    const parsed = parseUnaryTest(this.props.cell?.businessObject?.text);
    if (parsed) this.setState({ value: parsed.value });
    else this.forceUpdate();
  }

  onInput(e: { target: { value: string } }): void {
    this.setState({ value: e.target.value });
  }

  onBlur(): void {
    const value = this.state!.value;
    const parsed = parseUnaryTest(this.props.cell.businessObject.text);
    // Keep the current operator; if there's no usable operator yet but the user
    // typed a value, default to equals.
    let operator: SimpleOperator = parsed && parsed.operator !== "any" ? parsed.operator : "any";
    if (operator === "any" && value.trim() !== "") operator = "=";
    this._modeling!.editCell(this.props.cell.businessObject, composeUnaryTest(operator, value));
  }

  render() {
    const { cell, rowIndex, colIndex } = this.props;

    if (!isInputEntry(cell) || parseUnaryTest(cell.businessObject?.text) === null) {
      return createElement(DecisionRulesCellEditorComponent as never, this.props as never);
    }

    return createElement(
      Cell as never,
      {
        className: "input-cell",
        elementId: cell.id,
        coords: `${rowIndex}:${colIndex}`,
        "data-row-id": this.props.row.id,
        "data-col-id": this.props.col.id,
      },
      createElement("input", {
        className: "dms-value",
        type: "text",
        value: this.state!.value,
        placeholder: "-",
        onInput: this.onInput,
        onBlur: this.onBlur,
      }),
    );
  }
}
