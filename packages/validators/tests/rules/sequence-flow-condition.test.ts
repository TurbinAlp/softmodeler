import { describe, it, expect } from 'vitest';
import { sequenceFlowCondition } from '../../src/rules/sequence-flow-condition.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('sequence-flow-condition', () => {
  it('warns when SequenceFlow from ExclusiveGateway has no condition', () => {
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1' };
    const flow = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: gw };
    const root = makeRoot([gw, flow]);
    const issues = sequenceFlowCondition(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'f1',
      severity: 'warning',
      rule: 'sequence-flow-condition',
    });
  });

  it('passes when SequenceFlow has conditionExpression', () => {
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1' };
    const flow = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: gw, conditionExpression: '${x > 1}' };
    const root = makeRoot([gw, flow]);
    expect(sequenceFlowCondition(root)).toHaveLength(0);
  });

  it('passes when SequenceFlow is the default flow', () => {
    const flow = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: null as any };
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1', default: flow };
    flow.sourceRef = gw;
    const root = makeRoot([gw, flow]);
    expect(sequenceFlowCondition(root)).toHaveLength(0);
  });

  it('handles default as string id', () => {
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1', default: 'f1' };
    const flow = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: gw };
    const root = makeRoot([gw, flow]);
    expect(sequenceFlowCondition(root)).toHaveLength(0);
  });

  it('ignores flows not from ExclusiveGateway', () => {
    const task = { $type: 'bpmn:UserTask', id: 'ut1' };
    const flow = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: task };
    const root = makeRoot([task, flow]);
    expect(sequenceFlowCondition(root)).toHaveLength(0);
  });

  it('ignores non-SequenceFlow elements', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    expect(sequenceFlowCondition(root)).toHaveLength(0);
  });

  it('handles missing rootElements', () => {
    expect(sequenceFlowCondition({})).toHaveLength(0);
  });

  it('warns only for non-default flows without conditions', () => {
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1', default: null as any };
    const flow1 = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: gw, conditionExpression: '${x > 1}' };
    const flow2 = { $type: 'bpmn:SequenceFlow', id: 'f2', sourceRef: gw };
    const flow3 = { $type: 'bpmn:SequenceFlow', id: 'f3', sourceRef: gw };
    gw.default = flow2;
    const root = makeRoot([gw, flow1, flow2, flow3]);
    const issues = sequenceFlowCondition(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.elementId).toBe('f3');
  });
});
