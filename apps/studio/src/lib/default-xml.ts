export const DEFAULT_XML = `<?xml version="1.0" encoding="UTF-8"?>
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

/** Build process XML from create dialog values */
export function buildProcessXml(opts: {
  name: string;
  key: string;
  description?: string;
}): string {
  const docTag = opts.description
    ? `\n    <documentation>${escapeXml(opts.description)}</documentation>`
    : "";
  return DEFAULT_XML
    .replace('id="Process_1"', `id="${escapeXml(opts.key)}"`)
    .replace('name=""', `name="${escapeXml(opts.name)}"`)
    .replace(
      '<startEvent id="StartEvent_1"',
      `${docTag}\n    <startEvent id="StartEvent_1"`,
    )
    .replace('bpmnElement="Process_1"', `bpmnElement="${escapeXml(opts.key)}"`);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
