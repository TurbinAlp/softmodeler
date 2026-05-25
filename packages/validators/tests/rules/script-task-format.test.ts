import { describe, it, expect } from 'vitest';
import { scriptTaskFormat } from '../../src/rules/script-task-format.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('script-task-format', () => {
  it('reports error when ScriptTask has no scriptFormat', () => {
    const root = makeRoot([{ $type: 'bpmn:ScriptTask', id: 'sc1' }]);
    const issues = scriptTaskFormat(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'sc1',
      severity: 'error',
      rule: 'script-task-format',
    });
  });

  it('passes when ScriptTask has scriptFormat', () => {
    const root = makeRoot([{ $type: 'bpmn:ScriptTask', id: 'sc1', scriptFormat: 'groovy' }]);
    expect(scriptTaskFormat(root)).toHaveLength(0);
  });

  it('ignores non-ScriptTask elements', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    expect(scriptTaskFormat(root)).toHaveLength(0);
  });

  it('handles missing rootElements', () => {
    expect(scriptTaskFormat({})).toHaveLength(0);
  });

  it('reports error for empty string scriptFormat', () => {
    const root = makeRoot([{ $type: 'bpmn:ScriptTask', id: 'sc1', scriptFormat: '' }]);
    const issues = scriptTaskFormat(root);
    expect(issues).toHaveLength(1);
  });
});
