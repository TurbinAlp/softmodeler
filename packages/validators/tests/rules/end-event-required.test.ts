import { describe, it, expect } from 'vitest';
import { endEventRequired } from '../../src/rules/end-event-required.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('end-event-required', () => {
  it('reports warning when Process has no EndEvent', () => {
    const root = makeRoot([{ $type: 'bpmn:StartEvent', id: 'se1' }]);
    const issues = endEventRequired(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'proc1',
      severity: 'warning',
      rule: 'end-event-required',
    });
  });

  it('passes when Process has an EndEvent', () => {
    const root = makeRoot([{ $type: 'bpmn:EndEvent', id: 'ee1' }]);
    expect(endEventRequired(root)).toHaveLength(0);
  });

  it('reports warning for empty flowElements', () => {
    const root = makeRoot([]);
    expect(endEventRequired(root)).toHaveLength(1);
  });

  it('handles missing rootElements', () => {
    expect(endEventRequired({})).toHaveLength(0);
  });
});
