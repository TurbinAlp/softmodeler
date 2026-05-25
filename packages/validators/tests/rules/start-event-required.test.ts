import { describe, it, expect } from 'vitest';
import { startEventRequired } from '../../src/rules/start-event-required.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('start-event-required', () => {
  it('reports error when Process has no StartEvent', () => {
    const root = makeRoot([{ $type: 'bpmn:EndEvent', id: 'ee1' }]);
    const issues = startEventRequired(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'proc1',
      severity: 'error',
      rule: 'start-event-required',
    });
  });

  it('passes when Process has a StartEvent', () => {
    const root = makeRoot([{ $type: 'bpmn:StartEvent', id: 'se1' }]);
    expect(startEventRequired(root)).toHaveLength(0);
  });

  it('reports error for empty flowElements', () => {
    const root = makeRoot([]);
    expect(startEventRequired(root)).toHaveLength(1);
  });

  it('handles missing rootElements', () => {
    expect(startEventRequired({})).toHaveLength(0);
  });

  it('checks multiple processes independently', () => {
    const root = {
      rootElements: [
        { $type: 'bpmn:Process', id: 'p1', flowElements: [{ $type: 'bpmn:StartEvent', id: 'se1' }] },
        { $type: 'bpmn:Process', id: 'p2', flowElements: [{ $type: 'bpmn:EndEvent', id: 'ee1' }] },
      ],
    };
    const issues = startEventRequired(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.elementId).toBe('p2');
  });
});
