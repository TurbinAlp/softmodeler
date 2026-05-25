import { describe, it, expect } from 'vitest';
import { emptyProcess } from '../../src/rules/empty-process.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('empty-process', () => {
  it('reports error when Process has no flow elements', () => {
    const root = makeRoot([]);
    const issues = emptyProcess(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'proc1',
      severity: 'error',
      rule: 'empty-process',
    });
  });

  it('passes when Process has flow elements', () => {
    const root = makeRoot([{ $type: 'bpmn:StartEvent', id: 'se1' }]);
    expect(emptyProcess(root)).toHaveLength(0);
  });

  it('handles missing flowElements property', () => {
    const root = { rootElements: [{ $type: 'bpmn:Process', id: 'p1' }] };
    const issues = emptyProcess(root);
    expect(issues).toHaveLength(1);
  });

  it('handles missing rootElements', () => {
    expect(emptyProcess({})).toHaveLength(0);
  });

  it('ignores non-Process rootElements', () => {
    const root = { rootElements: [{ $type: 'bpmn:Collaboration', id: 'c1' }] };
    expect(emptyProcess(root)).toHaveLength(0);
  });
});
