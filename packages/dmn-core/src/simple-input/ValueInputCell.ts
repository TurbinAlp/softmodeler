import { Component } from "inferno";
import { createElement } from "inferno-create-element";
import { Cell } from "table-js/lib/components";
import DecisionRulesCellEditorComponent from "dmn-js-decision-table/lib/features/decision-rules/components/DecisionRulesCellEditorComponent";
import { parseUnaryTest, composeUnaryTest, OPERATORS, type SimpleOperator } from "./feel.js";
import { parseAllowedValues, toFeelLiteral, sanitizeNumeric } from "../allowed-values.js";

interface CellProps {
  cell: { id: string; businessObject: { $type?: string; text?: string } };
  row: { id: string };
  col: {
    id: string;
    businessObject?: {
      id?: string;
      inputExpression?: { typeRef?: string };
      inputValues?: { text?: string };
      outputValues?: { text?: string };
      typeRef?: string;
    };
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
  private _colId: string | undefined;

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
    this.onNumberInput = this.onNumberInput.bind(this);
    this.onValueBlur = this.onValueBlur.bind(this);
    this.onValueSelect = this.onValueSelect.bind(this);
    this.onOutputSelect = this.onOutputSelect.bind(this);
  }

  componentWillMount(): void {
    const ctx = this.context as {
      injector: { get(name: string): unknown };
      changeSupport: ValueInputCell["_changeSupport"];
    };
    this._modeling = ctx.injector.get("modeling") as ValueInputCell["_modeling"];
    this._changeSupport = ctx.changeSupport;
    this._changeSupport!.onElementsChanged(this.props.cell.id, this.onElementsChanged);
    // Also react to the column (input clause) changing — e.g. when allowed
    // values are edited — so the value editor switches to a dropdown at once.
    this._colId = this.props.col?.businessObject?.id;
    if (this._colId) this._changeSupport!.onElementsChanged(this._colId, this.onElementsChanged);
  }

  componentWillUnmount(): void {
    this._changeSupport!.offElementsChanged(this.props.cell.id, this.onElementsChanged);
    if (this._colId) this._changeSupport!.offElementsChanged(this._colId, this.onElementsChanged);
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

  /** Number columns: keep only digits, a single leading sign and decimal point. */
  onNumberInput(e: { target: { value: string } }): void {
    this.setState({ value: sanitizeNumeric(e.target.value) });
  }

  onValueBlur(): void {
    this.commitValue(this.state!.value);
  }

  onValueSelect(e: { target: { value: string } }): void {
    this.setState({ value: e.target.value });
    this.commitValue(e.target.value);
  }

  /** Output cell: the chosen allowed value is written directly as the cell FEEL. */
  onOutputSelect(e: { target: { value: string } }): void {
    this._modeling!.editCell(this.props.cell.businessObject, e.target.value);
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
    const cellType = cell?.businessObject?.$type ?? "";

    // Output cell: offer the column's allowed values as a dropdown; otherwise
    // fall back to dmn-js's default FEEL editor.
    if (/LiteralExpression$/.test(cellType)) {
      const typeRefOut = col?.businessObject?.typeRef ?? "string";
      const allowedOut = parseAllowedValues(col?.businessObject?.outputValues?.text);
      let options: { value: string; label: string }[] | null = null;
      if (allowedOut.length) {
        options = allowedOut.map((v) => ({ value: toFeelLiteral(v, typeRefOut), label: v }));
      } else if (typeRefOut === "boolean") {
        options = [
          { value: "true", label: "true" },
          { value: "false", label: "false" },
        ];
      }
      if (!options) {
        return createElement(DecisionRulesCellEditorComponent as never, this.props as never);
      }
      const current = cell.businessObject.text ?? "";
      return createElement(
        Cell as never,
        {
          className: "output-cell",
          elementId: cell.id,
          coords: `${rowIndex}:${colIndex}`,
          "data-row-id": this.props.row.id,
          "data-col-id": this.props.col.id,
        },
        // Wrap in .dms-cell so the select fills the whole cell and the chevron
        // sits at the far right edge.
        createElement(
          "div",
          { className: "dms-cell" },
          createElement(
            "select",
            { className: "dms-value dms-value-select", value: current, onChange: this.onOutputSelect },
            createElement("option", { value: "", key: "__any" }, "-"),
            options.map((o) => createElement("option", { value: o.value, key: o.value }, o.label)),
          ),
        ),
      );
    }

    if (!isInputEntry(cell) || parseUnaryTest(cell.businessObject?.text) === null) {
      return createElement(DecisionRulesCellEditorComponent as never, this.props as never);
    }

    const { operator, value } = this.state!;
    const typeRef = col?.businessObject?.inputExpression?.typeRef ?? "string";
    const allowed = parseAllowedValues(col?.businessObject?.inputValues?.text);

    // The value editor follows the column type: allowed values → dropdown of
    // those; boolean → true/false dropdown; number → numeric input; else text.
    let valueEditor: unknown;
    if (allowed.length) {
      valueEditor = createElement(
        "select",
        { className: "dms-value dms-value-select", value, onChange: this.onValueSelect },
        createElement("option", { value: "", key: "__any" }, "-"),
        allowed.map((v) => createElement("option", { value: toFeelLiteral(v, typeRef), key: v }, v)),
      );
    } else if (typeRef === "boolean") {
      valueEditor = createElement(
        "select",
        { className: "dms-value dms-value-select", value, onChange: this.onValueSelect },
        createElement("option", { value: "", key: "__any" }, "-"),
        createElement("option", { value: "true", key: "true" }, "true"),
        createElement("option", { value: "false", key: "false" }, "false"),
      );
    } else if (typeRef === "number") {
      // text + strict sanitize: more reliable than type=number at blocking
      // letters/paste while keeping the typed value readable.
      valueEditor = createElement("input", {
        className: "dms-value",
        type: "text",
        inputMode: "decimal",
        value,
        placeholder: "value",
        onInput: this.onNumberInput,
        onBlur: this.onValueBlur,
      });
    } else {
      valueEditor = createElement("input", {
        className: "dms-value",
        type: "text",
        value,
        placeholder: "value",
        onInput: this.onValueInput,
        onBlur: this.onValueBlur,
      });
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
