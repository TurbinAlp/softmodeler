import { BpmnModdle } from "bpmn-moddle";
import dagre from "@dagrejs/dagre";
import { flowableModdleDescriptor } from "@softmodeler/flowable-moddle";
import { validate, type ValidationIssue } from "@softmodeler/validators";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const DEFAULT_PROCESS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
             xmlns:omgdc="http://www.omg.org/spec/DD/20100524/DC"
             xmlns:omgdi="http://www.omg.org/spec/DD/20100524/DI"
             xmlns:flowable="http://flowable.org/bpmn"
             typeLanguage="http://www.w3.org/2001/XMLSchema"
             expressionLanguage="http://www.w3.org/1999/XPath"
             targetNamespace="http://flowable.org/bpmn"
             id="Definitions_1">
  <process id="Process_1" name="" isExecutable="true">
    <startEvent id="StartEvent_1" name="Start" />
  </process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">
      <bpmndi:BPMNShape id="StartEvent_1_di" bpmnElement="StartEvent_1">
        <omgdc:Bounds x="180" y="160" width="36" height="36" />
      </bpmndi:BPMNShape>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</definitions>`;

/** Build a minimal Flowable BPMN process from a name/key/description. */
export function generateProcess(opts: { name: string; key: string; description?: string }): string {
  const docTag = opts.description
    ? `\n    <documentation>${escapeXml(opts.description)}</documentation>`
    : "";
  return DEFAULT_PROCESS_XML.replace('id="Process_1"', `id="${escapeXml(opts.key)}"`)
    .replace('name=""', `name="${escapeXml(opts.name)}"`)
    .replace('<startEvent id="StartEvent_1"', `${docTag}\n    <startEvent id="StartEvent_1"`)
    .replace('bpmnElement="Process_1"', `bpmnElement="${escapeXml(opts.key)}"`);
}

function moddle(): BpmnModdle {
  return new BpmnModdle({ flowable: flowableModdleDescriptor });
}

/** Parse BPMN XML into a moddle Definitions root. */
export async function parseDefinitions(xml: string): Promise<any> {
  const { rootElement } = await moddle().fromXML(xml);
  return rootElement;
}

export interface ValidateResult {
  valid: boolean;
  issues: ValidationIssue[];
  parseError?: string;
}

/** Validate BPMN XML using the shared rule set. */
export async function validateXml(xml: string): Promise<ValidateResult> {
  let root: any;
  try {
    root = await parseDefinitions(xml);
  } catch (err) {
    return { valid: false, issues: [], parseError: err instanceof Error ? err.message : String(err) };
  }
  const issues = validate(root);
  return { valid: issues.every((i) => i.severity !== "error"), issues };
}

const EDGE_RE = /<(?:\w+:)?BPMNEdge\b/g;
const FLOW_RE = /<(?:\w+:)?sequenceFlow\b/g;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Default visual size per BPMN element type. */
function sizeFor(type: string): { w: number; h: number } {
  if (/Event$/.test(type)) return { w: 36, h: 36 };
  if (/Gateway$/.test(type)) return { w: 50, h: 50 };
  return { w: 100, h: 80 };
}

const refId = (ref: any): string | undefined => (typeof ref === "string" ? ref : ref?.id);

/** Orthogonal (right-angle) waypoints from a source box to a target box, left→right. */
function routeOrthogonal(s: Box, t: Box): { x: number; y: number }[] {
  const start = { x: Math.round(s.x + s.w), y: Math.round(s.y + s.h / 2) };
  const end = { x: Math.round(t.x), y: Math.round(t.y + t.h / 2) };
  if (Math.abs(start.y - end.y) < 2 || end.x <= start.x) return [start, end];
  const midX = Math.round((start.x + end.x) / 2);
  return [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
}

/**
 * Generate a human-style diagram (DI) for BPMN XML using dagre: left→right
 * ranked node placement + orthogonal edge routing. Replaces any existing
 * diagram. Returns the original XML if parsing/layout fails.
 */
export async function layoutBpmn(xml: string): Promise<string> {
  let root: any;
  try {
    root = await parseDefinitions(xml);
  } catch {
    return xml;
  }

  const processes: any[] = (root.rootElements ?? []).filter((e: any) => e.$type === "bpmn:Process");
  if (processes.length === 0) return xml;

  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "LR", nodesep: 50, ranksep: 80, marginx: 40, marginy: 40 });
  g.setDefaultEdgeLabel(() => ({}));

  const sizes: Record<string, { w: number; h: number }> = {};
  const edgeRefs: { id: string; src: string; tgt: string }[] = [];

  for (const proc of processes) {
    for (const el of proc.flowElements ?? []) {
      if (el.$type === "bpmn:SequenceFlow") {
        const src = refId(el.sourceRef);
        const tgt = refId(el.targetRef);
        if (src && tgt) edgeRefs.push({ id: el.id, src, tgt });
      } else if (el.id) {
        const s = sizeFor(el.$type);
        sizes[el.id] = s;
        g.setNode(el.id, { width: s.w, height: s.h });
      }
    }
  }
  for (const e of edgeRefs) {
    if (sizes[e.src] && sizes[e.tgt]) g.setEdge(e.src, e.tgt);
  }

  dagre.layout(g);

  // dagre gives node centers; convert to top-left boxes.
  const boxes: Record<string, Box> = {};
  for (const id of g.nodes()) {
    const n = g.node(id);
    if (!n) continue;
    boxes[id] = { x: Math.round(n.x - n.width / 2), y: Math.round(n.y - n.height / 2), w: n.width, h: n.height };
  }

  const shapeXml = Object.entries(boxes)
    .map(
      ([id, b]) =>
        `      <bpmndi:BPMNShape id="${id}_di" bpmnElement="${id}">\n` +
        `        <omgdc:Bounds x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" />\n` +
        `      </bpmndi:BPMNShape>`,
    )
    .join("\n");

  const edgeXml = edgeRefs
    .filter((e) => boxes[e.src] && boxes[e.tgt])
    .map((e) => {
      const pts = routeOrthogonal(boxes[e.src]!, boxes[e.tgt]!);
      const wp = pts.map((p) => `        <omgdi:waypoint x="${p.x}" y="${p.y}" />`).join("\n");
      return `      <bpmndi:BPMNEdge id="${e.id}_di" bpmnElement="${e.id}">\n${wp}\n      </bpmndi:BPMNEdge>`;
    })
    .join("\n");

  const diagram =
    `  <bpmndi:BPMNDiagram id="BPMNDiagram_1">\n` +
    `    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="${processes[0].id}">\n` +
    `${shapeXml}\n${edgeXml}\n` +
    `    </bpmndi:BPMNPlane>\n` +
    `  </bpmndi:BPMNDiagram>`;

  // Strip any existing diagram, ensure DI namespaces, then inject ours.
  let out = xml.replace(/<(?:\w+:)?BPMNDiagram[\s\S]*?<\/(?:\w+:)?BPMNDiagram>\s*/g, "");
  const ns: [string, string][] = [
    ["xmlns:bpmndi", "http://www.omg.org/spec/BPMN/20100524/DI"],
    ["xmlns:omgdc", "http://www.omg.org/spec/DD/20100524/DC"],
    ["xmlns:omgdi", "http://www.omg.org/spec/DD/20100524/DI"],
  ];
  for (const [attr, uri] of ns) {
    if (!out.includes(attr)) out = out.replace(/<definitions\b/, `<definitions ${attr}="${uri}"`);
  }
  return out.replace(/<\/definitions>\s*$/, `${diagram}\n</definitions>`);
}

/**
 * Ensure BPMN XML is renderable: if it has no diagram, or is missing edge DI
 * for its sequence flows (a common AI/author mistake — shapes drawn, arrows
 * missing), regenerate a full layout. Complete diagrams (e.g. editor-saved) are
 * returned untouched. Never throws — falls back to the original on failure.
 */
export async function ensureRenderable(xml: string): Promise<string> {
  if (!xml || !xml.includes("definitions")) return xml;
  const flows = (xml.match(FLOW_RE) ?? []).length;
  const edges = (xml.match(EDGE_RE) ?? []).length;
  const hasPlane = xml.includes("BPMNPlane");
  if (hasPlane && edges >= flows) return xml;
  try {
    return await layoutBpmn(xml);
  } catch {
    return xml;
  }
}

export interface BpmnSummary {
  processes: { id: string; name?: string; elementCount: number }[];
  hasDiagram: boolean;
}

/** Summarize the processes/elements in a BPMN document. */
export async function inspectBpmn(xml: string): Promise<BpmnSummary> {
  const root = await parseDefinitions(xml);
  const rootElements: any[] = root.rootElements ?? [];
  const processes = rootElements
    .filter((el) => el.$type === "bpmn:Process")
    .map((p) => ({
      id: p.id,
      name: p.name || undefined,
      elementCount: (p.flowElements ?? []).length,
    }));
  const hasDiagram = (root.diagrams ?? []).length > 0;
  return { processes, hasDiagram };
}
