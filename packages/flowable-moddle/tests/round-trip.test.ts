import { describe, it, expect } from 'vitest';
import { BpmnModdle } from 'bpmn-moddle';
import { flowableModdleDescriptor } from '../src/index.js';

const FLOWABLE_BPMN_XML = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                  xmlns:flowable="http://flowable.org/bpmn"
                  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
                  id="Definitions_1"
                  targetNamespace="http://bpmn.io/schema/bpmn">
  <bpmn:process id="Process_1" isExecutable="true"
                flowable:candidateStarterUsers="admin,manager"
                flowable:candidateStarterGroups="hr-group"
                flowable:historyTimeToLive="P180D">
    <bpmn:userTask id="UserTask_1" name="Review"
                   flowable:assignee="kermit"
                   flowable:candidateUsers="gonzo,fozzie"
                   flowable:candidateGroups="management"
                   flowable:dueDate="2026-12-31"
                   flowable:formKey="reviewForm"
                   flowable:priority="50"
                   flowable:owner="kermit"
                   flowable:category="approval" />
    <bpmn:serviceTask id="ServiceTask_1" name="Execute"
                      flowable:class="com.example.MyDelegate"
                      flowable:resultVariableName="result"
                      flowable:type="http"
                      flowable:skipExpression="\${skip}" />
    <bpmn:scriptTask id="ScriptTask_1" name="Script"
                     flowable:autoStoreVariables="true"
                     flowable:resultVariable="scriptResult" />
    <bpmn:serviceTask id="ServiceTask_2" name="Async Service"
                      flowable:asyncBefore="true"
                      flowable:asyncAfter="false"
                      flowable:exclusive="true"
                      flowable:expression="\${myBean.execute()}" />
  </bpmn:process>
</bpmn:definitions>`;

function createModdle() {
  return new BpmnModdle({ flowable: flowableModdleDescriptor });
}

describe('flowable-moddle round-trip', () => {
  it('should parse Flowable extensions from XML', async () => {
    const moddle = createModdle();
    const { rootElement: definitions } = await moddle.fromXML(FLOWABLE_BPMN_XML);

    const process = definitions.rootElements[0];
    expect(process.candidateStarterUsers).toBe('admin,manager');
    expect(process.candidateStarterGroups).toBe('hr-group');
    expect(process.historyTimeToLive).toBe('P180D');

    const userTask = process.flowElements.find(
      (el: any) => el.id === 'UserTask_1',
    );
    expect(userTask.assignee).toBe('kermit');
    expect(userTask.candidateUsers).toBe('gonzo,fozzie');
    expect(userTask.candidateGroups).toBe('management');
    expect(userTask.dueDate).toBe('2026-12-31');
    expect(userTask.formKey).toBe('reviewForm');
    expect(userTask.priority).toBe('50');
    expect(userTask.owner).toBe('kermit');
    expect(userTask.category).toBe('approval');

    const serviceTask = process.flowElements.find(
      (el: any) => el.id === 'ServiceTask_1',
    );
    expect(serviceTask.class).toBe('com.example.MyDelegate');
    expect(serviceTask.resultVariableName).toBe('result');
    expect(serviceTask.type).toBe('http');
    expect(serviceTask.skipExpression).toBe('${skip}');

    const scriptTask = process.flowElements.find(
      (el: any) => el.id === 'ScriptTask_1',
    );
    expect(scriptTask.autoStoreVariables).toBe(true);
    expect(scriptTask.resultVariable).toBe('scriptResult');

    const asyncService = process.flowElements.find(
      (el: any) => el.id === 'ServiceTask_2',
    );
    expect(asyncService.asyncBefore).toBe(true);
    expect(asyncService.asyncAfter).toBe(false);
    expect(asyncService.exclusive).toBe(true);
    expect(asyncService.expression).toBe('${myBean.execute()}');
  });

  it('should round-trip without losing attributes', async () => {
    const moddle = createModdle();

    // Parse
    const { rootElement } = await moddle.fromXML(FLOWABLE_BPMN_XML);

    // Serialize back
    const { xml } = await moddle.toXML(rootElement, { format: true });

    // Parse again
    const { rootElement: roundTripped } = await moddle.fromXML(xml!);

    const process = roundTripped.rootElements[0];
    expect(process.candidateStarterUsers).toBe('admin,manager');
    expect(process.candidateStarterGroups).toBe('hr-group');
    expect(process.historyTimeToLive).toBe('P180D');

    const userTask = process.flowElements.find(
      (el: any) => el.id === 'UserTask_1',
    );
    expect(userTask.assignee).toBe('kermit');
    expect(userTask.candidateUsers).toBe('gonzo,fozzie');
    expect(userTask.candidateGroups).toBe('management');
    expect(userTask.formKey).toBe('reviewForm');

    const serviceTask = process.flowElements.find(
      (el: any) => el.id === 'ServiceTask_1',
    );
    expect(serviceTask.class).toBe('com.example.MyDelegate');
    expect(serviceTask.type).toBe('http');

    const scriptTask = process.flowElements.find(
      (el: any) => el.id === 'ScriptTask_1',
    );
    expect(scriptTask.autoStoreVariables).toBe(true);
    expect(scriptTask.resultVariable).toBe('scriptResult');
  });

  it('should preserve all flowable attributes in serialized XML', async () => {
    const moddle = createModdle();
    const { rootElement } = await moddle.fromXML(FLOWABLE_BPMN_XML);
    const { xml } = await moddle.toXML(rootElement, { format: true });

    // Verify key flowable attributes appear in the serialized XML
    expect(xml).toContain('flowable:assignee="kermit"');
    expect(xml).toContain('flowable:candidateUsers="gonzo,fozzie"');
    expect(xml).toContain('flowable:candidateGroups="management"');
    expect(xml).toContain('flowable:class="com.example.MyDelegate"');
    expect(xml).toContain('flowable:type="http"');
    expect(xml).toContain('flowable:asyncBefore="true"');
    expect(xml).toContain('flowable:autoStoreVariables="true"');
    expect(xml).toContain('flowable:resultVariable="scriptResult"');
    expect(xml).toContain('flowable:candidateStarterUsers="admin,manager"');
    expect(xml).toContain('flowable:historyTimeToLive="P180D"');
  });
});
