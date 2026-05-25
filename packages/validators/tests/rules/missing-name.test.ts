import { describe, it, expect } from 'vitest';
import { missingName } from '../../src/rules/missing-name.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('missing-name', () => {
  it('reports info when Task has no name', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    const issues = missingName(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'ut1',
      severity: 'info',
      rule: 'missing-name',
    });
  });

  it('passes when Task has a name', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1', name: 'Review' }]);
    expect(missingName(root)).toHaveLength(0);
  });

  it('checks multiple nameable types', () => {
    const root = makeRoot([
      { $type: 'bpmn:ServiceTask', id: 'st1' },
      { $type: 'bpmn:ScriptTask', id: 'sc1' },
      { $type: 'bpmn:StartEvent', id: 'se1' },
      { $type: 'bpmn:EndEvent', id: 'ee1' },
      { $type: 'bpmn:ExclusiveGateway', id: 'gw1' },
    ]);
    expect(missingName(root)).toHaveLength(5);
  });

  it('ignores SequenceFlow elements', () => {
    const root = makeRoot([{ $type: 'bpmn:SequenceFlow', id: 'sf1' }]);
    expect(missingName(root)).toHaveLength(0);
  });

  it('message includes element type without bpmn prefix', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    const issues = missingName(root);
    expect(issues[0]!.message).toBe('UserTask should have a name');
  });

  it('handles missing rootElements', () => {
    expect(missingName({})).toHaveLength(0);
  });

  it('reports info for empty string name', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1', name: '' }]);
    expect(missingName(root)).toHaveLength(1);
  });
});
