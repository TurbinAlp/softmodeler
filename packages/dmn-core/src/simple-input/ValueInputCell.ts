import { Component } from "inferno";
import { createElement } from "inferno-create-element";
import { Cell } from "table-js/lib/components";
import DecisionRulesCellEditorComponent from "dmn-js-decision-table/lib/features/decision-rules/components/DecisionRulesCellEditorComponent";
import { parseUnaryTest, composeUnaryTest, OPERATORS, type SimpleOperator } from "./feel.js";
import { parseAllowedValues, toFeelLiteral } from "../allowed-values.js";

interface CellProps {
  cell: { id: string; businessObject: { $type?: string; text?: string } };
  row: { id: string };
  col: {
    id: string;
    businessObject?: { inputExpression?: { typeRef?: string }; inputValues?: { text?: string } };
  };
  rowIndex: number;
  colIndex: number;
}

interface CellState {
  operator: SimpleOperator;
  value: string;
}

function isInputEntry(cell: CellProps["cell"]): boolean {
  const t = cell?.businessObject?.$type;
  return typeof t === "string" && /UnaryTests$/.test(t);
}

/**
 * Input rule cell in Flowable-style "simple mode": each input cell carries its
 * OWN operator dropdown plus a value (a plain input, or a dropdown when the
 * column defines allowed values). Output cells and input expressions too
 * complex for simple mode fall back to dmn-js's default FEEL editor. The cell
 * still stores a single standard-DMN FEEL unary test (operator + value).
 */
export default class ValueInputCell extends Component<CellProps, CellState> {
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
    this.onValueSelect = this.onValueSelect.bind(this);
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
    // Don't write an empty comparator (it would collapse to "any") — wait for a value.
    if (operator === "any" || value.trim() !== "") this.commit(operator, value);
  }

  onValueInput(e: { target: { value: string } }): void {
    this.setState({ value: e.target.value });
  }

  onValueBlur(): void {
    this.commitValue(this.state!.value);
  }

  onValueSelect(e: { target: { value: string } }): void {
    this.setState({ value: e.target.value });
    this.commitValue(e.target.value);
  }

  /** Commit a value, defaulting the operator to "=" when one was typed against "any". */
  private commitValue(value: string): void {
    let operator = this.state!.operator;
    if (operator === "any" && value.trim() !== "") operator = "=";
    this.setState({ operator });
    this.commit(operator, value);
  }

  render() {
    const { cell, rowIndex, colIndex, col } = this.props;

    if (!isInputEntry(cell) || parseUnaryTest(cell.businessObject?.text) === null) {
      return createElement(DecisionRulesCellEditorComponent as never, this.props as never);
    }

    const { operator, value } = this.state!;
    const typeRef = col?.businessObject?.inputExpression?.typeRef ?? "string";
    const allowed = parseAllowedValues(col?.businessObject?.inputValues?.text);

    const valueEditor = allowed.length
      ? createElement(
          "select",
          { className: "dms-value dms-value-select", value, onChange: this.onValueSelect },
          createElement("option", { value: "", key: "__any" }, "-"),
          allowed.map((v) => createElement("option", { value: toFeelLiteral(v, typeRef), key: v }, v)),
        )
      : createElement("input", {
          className: "dms-value",
          type: "text",
          value,
          placeholder: "value",
          onInput: this.onValueInput,
          onBlur: this.onValueBlur,
        });

    return createElement(
      Cell as never,
      {
        className: "input-cell",
        elementId: cell.id,
        coords: `${rowIndex}:${colIndex}`,
        "data-row-id": this.props.row.id,
        "data-col-id": this.props.col.id,
      },
      createElement(
        "div",
        { className: "dms-cell" },
        createElement(
          "select",
          { className: "dms-op", value: operator, onChange: this.onOperatorChange },
          OPERATORS.map((o) => createElement("option", { value: o.value, key: o.value }, o.label)),
        ),
        valueEditor,
      ),
    );
  }
}
