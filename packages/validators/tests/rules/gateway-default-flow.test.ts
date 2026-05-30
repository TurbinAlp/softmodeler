import { describe, it, expect } from 'vitest';
import { gatewayDefaultFlow } from '../../src/rules/gateway-default-flow.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('gateway-default-flow', () => {
  it('warns when ExclusiveGateway has conditional flows but no default', () => {
    const flow1 = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: 'gw1', conditionExpression: '${x > 1}' };
    const flow2 = { $type: 'bpmn:SequenceFlow', id: 'f2', sourceRef: 'gw1', conditionExpression: '${x <= 1}' };
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1' };
    const root = makeRoot([gw, flow1, flow2]);
    const issues = gatewayDefaultFlow(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'gw1',
      severity: 'warning',
      rule: 'gateway-default-flow',
    });
  });

  it('passes when ExclusiveGateway has default flow', () => {
    const flow1 = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: 'gw1', conditionExpression: '${x > 1}' };
    const flow2 = { $type: 'bpmn:SequenceFlow', id: 'f2', sourceRef: 'gw1' };
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1', default: flow2 };
    const root = makeRoot([gw, flow1, flow2]);
    expect(gatewayDefaultFlow(root)).toHaveLength(0);
  });

  it('passes when gateway has only one outgoing flow', () => {
    const flow1 = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: 'gw1', conditionExpression: '${x > 1}' };
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1' };
    const root = makeRoot([gw, flow1]);
    expect(gatewayDefaultFlow(root)).toHaveLength(0);
  });

  it('passes when no outgoing flows have conditions', () => {
    const flow1 = { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: 'gw1' };
    const flow2 = { $type: 'bpmn:SequenceFlow', id: 'f2', sourceRef: 'gw1' };
    const gw = { $type: 'bpmn:ExclusiveGateway', id: 'gw1' };
    const root = makeRoot([gw, flow1, flow2]);
    expect(gatewayDefaultFlow(root)).toHaveLength(0);
  });

  it('ignores non-ExclusiveGateway elements', () => {
    const root = makeRoot([{ $type: 'bpmn:ParallelGateway', id: 'pg1' }]);
    expect(gatewayDefaultFlow(root)).toHaveLength(0);
  });

  it('handles missing rootElements', () => {
    expect(gatewayDefaultFlow({})).toHaveLength(0);
  });
});
