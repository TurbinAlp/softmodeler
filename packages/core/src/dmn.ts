import { DmnModdle } from "dmn-moddle";
import { flowableDmnModdleDescriptor } from "@softmodeler/flowable-dmn-moddle";
import { validateDmn, type ValidationIssue } from "@softmodeler/validators";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * A minimal, renderable DMN 1.3 decision: one decision table with a single
 * input/output and one empty rule, plus DMNDI so the DRD shows the decision
 * node. dmn-js opens this straight into its editor.
 */
const DEFAULT_DECISION_XML = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"
             xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/"
             xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/"
             xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"
             xmlns:flowable="http://flowable.org/dmn"
             id="definitions_KEY"
             name="NAME"
             namespace="http://www.flowable.org/dmn"
             exporter="SoftModeler"
             exporterVersion="1.0">
  <decision id="KEY" name="NAME">
    <decisionTable id="decisionTable_KEY" hitPolicy="FIRST">
      <input id="input_1" label="Input">
        <inputExpression id="inputExpression_1" typeRef="string">
          <text>input1</text>
        </inputExpression>
      </input>
      <output id="output_1" label="Output" name="output" typeRef="string" />
      <rule id="rule_1">
        <inputEntry id="inputEntry_1">
          <text>"yes"</text>
        </inputEntry>
        <outputEntry id="outputEntry_1">
          <text>"Approved"</text>
        </outputEntry>
      </rule>
      <rule id="rule_2">
        <inputEntry id="inputEntry_2">
          <text></text>
        </inputEntry>
        <outputEntry id="outputEntry_2">
          <text>"Rejected"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <dmndi:DMNDI>
    <dmndi:DMNDiagram id="DMNDiagram_KEY">
      <dmndi:DMNShape id="DMNShape_KEY" dmnElementRef="KEY">
        <dc:Bounds height="80" width="180" x="160" y="100" />
      </dmndi:DMNShape>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>`;

/** Build a minimal Flowable DMN decision from a name/key. */
export function generateDecision(opts: { name: string; key: string; description?: string }): string {
  const safeKey = escapeXml(opts.key);
  const safeName = escapeXml(opts.name);
  return DEFAULT_DECISION_XML.replace(/KEY/g, safeKey).replace(/NAME/g, safeName);
}

function dmnModdle(): DmnModdle {
  return new DmnModdle({ flowable: flowableDmnModdleDescriptor });
}

/** Parse DMN XML into a moddle Definitions root. */
export async function parseDmn(xml: string): Promise<any> {
  const { rootElement } = await dmnModdle().fromXML(xml);
  return rootElement;
}

export interface DmnValidateResult {
  valid: boolean;
  issues: ValidationIssue[];
  parseError?: string;
}

/** Validate DMN XML using the shared DMN rule set. */
export async function validateDmnXml(xml: string): Promise<DmnValidateResult> {
  let root: any;
  try {
    root = await parseDmn(xml);
  } catch (err) {
    return { valid: false, issues: [], parseError: err instanceof Error ? err.message : String(err) };
  }
  const issues = validateDmn(root);
  return { valid: issues.every((i) => i.severity !== "error"), issues };
}

export interface DmnSummary {
  decisions: { id: string; name?: string }[];
  hasDiagram: boolean;
}

/** Summarize the decisions in a DMN document. */
export async function inspectDmn(xml: string): Promise<DmnSummary> {
  const root = await parseDmn(xml);
  const drgElements: any[] = root.drgElement ?? [];
  const decisions = drgElements
    .filter((el) => el.$type === "dmn:Decision")
    .map((d) => ({ id: d.id, name: d.name || undefined }));
  const hasDiagram = Boolean(root.dmnDI) || xml.includes("DMNDI");
  return { decisions, hasDiagram };
}
