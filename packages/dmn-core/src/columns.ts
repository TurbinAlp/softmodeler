import type { DmnModeler } from "./types.js";
import { parseAllowedValues, toAllowedValuesArray } from "./allowed-values.js";

export interface InputColumn {
  label: string;
  /** The input expression text (the variable / FEEL the column tests). */
  variable: string;
  typeRef: string;
  /** Plain predefined/allowed values (no quotes); empty = none. */
  allowedValues: string[];
}

export interface OutputColumn {
  label: string;
  /** The output name (the result variable Flowable maps). */
  name: string;
  typeRef: string;
  /** Plain predefined/allowed values (no quotes); empty = none. */
  allowedValues: string[];
}

export interface DmnColumns {
  inputs: InputColumn[];
  outputs: OutputColumn[];
}

type Viewer = { get(name: string): unknown } | undefined;

interface InputBO {
  label?: string;
  inputExpression?: { text?: string; typeRef?: string };
  inputValues?: { text?: string };
}
interface OutputBO {
  label?: string;
  name?: string;
  typeRef?: string;
  outputValues?: { text?: string };
}
interface DecisionTableBO {
  input?: InputBO[];
  output?: OutputBO[];
}

interface Modeling {
  updateProperties(el: unknown, props: Record<string, unknown>): void;
  editInputExpression(inputExpression: unknown, props: Record<string, unknown>): void;
  editInputExpressionTypeRef(inputExpression: unknown, typeRef: string): void;
  editOutputName(output: unknown, name: string): void;
  editOutputTypeRef(output: unknown, typeRef: string): void;
  editAllowedValues(element: unknown, allowedValues: string[] | null): void;
}

function root(modeler: DmnModeler): { businessObject?: DecisionTableBO } | undefined {
  const viewer = modeler.getActiveViewer() as Viewer;
  const sheet = viewer?.get("sheet") as { getRoot(): { businessObject?: DecisionTableBO } } | undefined;
  return sheet?.getRoot();
}

function modeling(modeler: DmnModeler): Modeling | undefined {
  const viewer = modeler.getActiveViewer() as Viewer;
  return viewer?.get("modeling") as Modeling | undefined;
}

/** Read the input/output column definitions of the active decision table. */
export function getColumns(modeler: DmnModeler): DmnColumns {
  try {
    const bo = root(modeler)?.businessObject;
    const inputs = (bo?.input ?? []).map((i) => ({
      label: i.label ?? "",
      variable: i.inputExpression?.text ?? "",
      typeRef: i.inputExpression?.typeRef ?? "string",
      allowedValues: parseAllowedValues(i.inputValues?.text),
    }));
    const outputs = (bo?.output ?? []).map((o) => ({
      label: o.label ?? "",
      name: o.name ?? "",
      typeRef: o.typeRef ?? "string",
      allowedValues: parseAllowedValues(o.outputValues?.text),
    }));
    return { inputs, outputs };
  } catch {
    return { inputs: [], outputs: [] };
  }
}

/** Update the input column at `index` (label, variable expression, type, allowed values). */
export function editInputColumn(modeler: DmnModeler, index: number, values: InputColumn): void {
  const bo = root(modeler)?.businessObject;
  const m = modeling(modeler);
  const input = bo?.input?.[index];
  if (!input || !m) return;
  m.updateProperties(input, { label: values.label || undefined });
  if (input.inputExpression) {
    m.editInputExpression(input.inputExpression, { text: values.variable });
    m.editInputExpressionTypeRef(input.inputExpression, values.typeRef);
  }
  m.editAllowedValues(input, toAllowedValuesArray(values.allowedValues, values.typeRef));
}

/** Update the output column at `index` (label, name, type, allowed values). */
export function editOutputColumn(modeler: DmnModeler, index: number, values: OutputColumn): void {
  const bo = root(modeler)?.businessObject;
  const m = modeling(modeler);
  const output = bo?.output?.[index];
  if (!output || !m) return;
  m.updateProperties(output, { label: values.label || undefined });
  m.editOutputName(output, values.name);
  m.editOutputTypeRef(output, values.typeRef);
  m.editAllowedValues(output, toAllowedValuesArray(values.allowedValues, values.typeRef));
}
