import { Component } from "inferno";
import { createElement } from "inferno-create-element";
import { parseUnaryTest, composeUnaryTest, OPERATORS } from "./feel.js";

interface InputCell {
  id: string;
  businessObject: { $type?: string; text?: string };
}

function firstInputCell(row: { cells?: InputCell[] }): InputCell | undefined {
  return (row.cells ?? []).find(
    (c) => typeof c?.businessObject?.$type === "string" && /UnaryTests$/.test(c.businessObject.$type!),
  );
}

/** Header (`<th>`) for the independent operator column. */
export class OperatorHeaderCell extends Component<Record<string, unknown>, unknown> {
  render() {
    return createElement("th", { className: "operator-column-header" }, "");
  }
}

interface BodyProps {
  row: { id: string; cells?: InputCell[] };
  rowIndex: number;
}

/**
 * Body cell (`<td>`) for the operator column. Edits the operator portion of the
 * row's first input entry, keeping the value intact. The two cells (operator
 * here, value in ValueInputCell) edit the same FEEL unary test, so the model
 * stays a single standard-DMN input entry.
 */
export class OperatorBodyCell extends Component<BodyProps, unknown> {
  private _modeling: { editCell(bo: unknown, value: string): void } | undefined;
  private _changeSupport:
    | {
        onElementsChanged(id: string, cb: () => void): void;
        offElementsChanged(id: string, cb: () => void): void;
      }
    | undefined;
  private _inputCell: InputCell | undefined;

  constructor(props: BodyProps, context: unknown) {
    super(props, context);
    this.onElementsChanged = this.onElementsChanged.bind(this);
    this.onChange = this.onChange.bind(this);
  }

  componentWillMount(): void {
    const ctx = this.context as {
      injector: { get(name: string): unknown };
      changeSupport: OperatorBodyCell["_changeSupport"];
    };
    this._modeling = ctx.injector.get("modeling") as OperatorBodyCell["_modeling"];
    this._changeSupport = ctx.changeSupport;
    this._inputCell = firstInputCell(this.props.row);
    if (this._inputCell) this._changeSupport!.onElementsChanged(this._inputCell.id, this.onElementsChanged);
  }

  componentWillUnmount(): void {
    if (this._inputCell) this._changeSupport!.offElementsChanged(this._inputCell.id, this.onElementsChanged);
  }

  onElementsChanged(): void {
    this.forceUpdate();
  }

  onChange(e: { target: { value: string } }): void {
    if (!this._inputCell) return;
    const bo = this._inputCell.businessObject;
    const operator = e.target.value;
    const current = parseUnaryTest(bo.text);
    const value = operator === "any" ? "" : current ? current.value : "";
    this._modeling!.editCell(bo, composeUnaryTest(operator as never, value));
  }

  render() {
    const inputCell = this._inputCell;
    if (!inputCell) return createElement("td", { className: "operator-column" });
    const parsed = parseUnaryTest(inputCell.businessObject.text);
    const operator = parsed ? parsed.operator : "any";
    return createElement(
      "td",
      { className: "operator-column", "data-row-id": this.props.row.id },
      createElement(
        "select",
        {
          className: "dms-operator-select",
          value: operator,
          disabled: parsed === null,
          onChange: this.onChange,
        },
        OPERATORS.map((o) => createElement("option", { value: o.value, key: o.value }, o.label)),
      ),
    );
  }
}
