import { Component } from "inferno";
import { createElement } from "inferno-create-element";
import { Cell } from "table-js/lib/components";
import DecisionRulesCellEditorComponent from "dmn-js-decision-table/lib/features/decision-rules/components/DecisionRulesCellEditorComponent";
import { parseUnaryTest, composeUnaryTest, OPERATORS, type SimpleOperator } from "./feel.js";

interface CellProps {
  cell: { id: string; businessObject: { $type?: string; text?: string } };
  row: { id: string };
  col: { id: string };
  rowIndex: number;
  colIndex: number;
}

interface OperatorState {
  operator: SimpleOperator;
  value: string;
}

function isInputEntry(cell: CellProps["cell"]): boolean {
  const t = cell?.businessObject?.$type;
  return typeof t === "string" && /UnaryTests$/.test(t);
}

/**
 * Flowable-style "simple mode" editor for decision-table input entries: an
 * operator dropdown (=, !=, <, <=, >, >=, IS IN, IS NOT IN) plus a value field.
 * Output cells and input expressions too complex for simple mode fall back to
 * dmn-js's default FEEL cell editor. The model is always written as plain FEEL,
 * so the stored DMN stays standard.
 */
export default class OperatorInputCell extends Component<CellProps, OperatorState> {
  private _modeling: { editCell(bo: unknown, value: string): void } | undefined;
  private _changeSupport:
    | {
        onElementsChanged(id: string, cb: () => void): void;
        offElementsChanged(id: string, cb: () => void): void;
      }
    | undefined;

  constructor(props: CellProps, context: unknown) {
    super(props, context);
    const parsed = parseUnaryTest(props.cell?.businessObject?.text) ?? {
      operator: "any" as SimpleOperator,
      value: "",
    };
    this.state = { operator: parsed.operator, value: parsed.value };
    this.onElementsChanged = this.onElementsChanged.bind(this);
    this.onOperatorChange = this.onOperatorChange.bind(this);
    this.onValueInput = this.onValueInput.bind(this);
    this.onValueBlur = this.onValueBlur.bind(this);
  }

  componentWillMount(): void {
    const ctx = this.context as {
      injector: { get(name: string): unknown };
      changeSupport: OperatorInputCell["_changeSupport"];
    };
    this._modeling = ctx.injector.get("modeling") as OperatorInputCell["_modeling"];
    this._changeSupport = ctx.changeSupport;
    this._changeSupport!.onElementsChanged(this.props.cell.id, this.onElementsChanged);
  }

  componentWillUnmount(): void {
    this._changeSupport!.offElementsChanged(this.props.cell.id, this.onElementsChanged);
  }

  onElementsChanged(): void {
    const parsed = parseUnaryTest(this.props.cell?.businessObject?.text);
    if (parsed) this.setState({ operator: parsed.operator, value: parsed.value });
    else this.forceUpdate();
  }

  private commit(operator: SimpleOperator, value: string): void {
    this._modeling!.editCell(this.props.cell.businessObject, composeUnaryTest(operator, value));
  }

  onOperatorChange(e: { target: { value: string } }): void {
    const operator = e.target.value as SimpleOperator;
    const value = operator === "any" ? "" : this.state!.value;
    this.setState({ operator, value });
    // Don't write an empty comparator (it would collapse back to "any") — wait
    // until the value field has content.
    if (operator === "any" || value.trim() !== "") this.commit(operator, value);
  }

  onValueInput(e: { target: { value: string } }): void {
    this.setState({ value: e.target.value });
  }

  onValueBlur(): void {
    this.commit(this.state!.operator, this.state!.value);
  }

  render() {
    const { cell, rowIndex, row, col, colIndex } = this.props;

    // Output cells, or input expressions too complex for the simple editor,
    // use dmn-js's default FEEL cell editor (advanced mode).
    if (!isInputEntry(cell) || parseUnaryTest(cell.businessObject?.text) === null) {
      return createElement(DecisionRulesCellEditorComponent as never, this.props as never);
    }

    const { operator, value } = this.state!;
    return createElement(
      Cell as never,
      {
        className: "input-cell",
        elementId: cell.id,
        coords: `${rowIndex}:${colIndex}`,
        "data-row-id": row.id,
        "data-col-id": col.id,
      },
      createElement(
        "div",
        { className: "dms-simple-input" },
        createElement(
          "select",
          { className: "dms-simple-operator", value: operator, onChange: this.onOperatorChange },
          OPERATORS.map((o) => createElement("option", { value: o.value, key: o.value }, o.label)),
        ),
        operator === "any"
          ? null
          : createElement("input", {
              className: "dms-simple-value",
              type: "text",
              value,
              placeholder: "value",
              onInput: this.onValueInput,
              onBlur: this.onValueBlur,
            }),
      ),
    );
  }
}
