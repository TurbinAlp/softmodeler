import { describe, it, expect } from 'vitest';
import { disconnectedElement } from '../../src/rules/disconnected-element.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('disconnected-element', () => {
  it('warns when element has no connections', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    const issues = disconnectedElement(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'ut1',
      severity: 'warning',
      rule: 'disconnected-element',
    });
  });

  it('passes when element has incoming and outgoing', () => {
    const root = makeRoot([
      { $type: 'bpmn:UserTask', id: 'ut1', incoming: [{}], outgoing: [{}] },
    ]);
    expect(disconnectedElement(root)).toHaveLength(0);
  });

  it('passes for element with only incoming (non-exempt)', () => {
    const root = makeRoot([
      { $type: 'bpmn:UserTask', id: 'ut1', incoming: [{}], outgoing: [] },
    ]);
    // Non-exempt elements only flag when BOTH are empty
    expect(disconnectedElement(root)).toHaveLength(0);
  });

  it('warns when StartEvent has no outgoing', () => {
    const root = makeRoot([{ $type: 'bpmn:StartEvent', id: 'se1' }]);
    const issues = disconnectedElement(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.message).toContain('StartEvent');
  });

  it('passes when StartEvent has outgoing', () => {
    const root = makeRoot([{ $type: 'bpmn:StartEvent', id: 'se1', outgoing: [{}] }]);
    expect(disconnectedElement(root)).toHaveLength(0);
  });

  it('warns when EndEvent has no incoming', () => {
    const root = makeRoot([{ $type: 'bpmn:EndEvent', id: 'ee1' }]);
    const issues = disconnectedElement(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.message).toContain('EndEvent');
  });

  it('passes when EndEvent has incoming', () => {
    const root = makeRoot([{ $type: 'bpmn:EndEvent', id: 'ee1', incoming: [{}] }]);
    expect(disconnectedElement(root)).toHaveLength(0);
  });

  it('warns when BoundaryEvent has no outgoing', () => {
    const root = makeRoot([{ $type: 'bpmn:BoundaryEvent', id: 'be1' }]);
    const issues = disconnectedElement(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.message).toContain('BoundaryEvent');
  });

  it('ignores SequenceFlow elements', () => {
    const root = makeRoot([{ $type: 'bpmn:SequenceFlow', id: 'sf1' }]);
    expect(disconnectedElement(root)).toHaveLength(0);
  });

  it('handles missing rootElements', () => {
    expect(disconnectedElement({})).toHaveLength(0);
  });
});
