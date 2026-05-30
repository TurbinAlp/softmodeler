import { describe, it, expect } from 'vitest';
import { validate, validators } from '../src/index.js';

describe('validate', () => {
  it('runs all validators by default', () => {
    const root = {
      rootElements: [
        {
          $type: 'bpmn:Process',
          id: 'proc1',
          flowElements: [
            { $type: 'bpmn:StartEvent', id: 'se1' },
            { $type: 'bpmn:UserTask', id: 'ut1', name: 'My Task', assignee: 'john' },
            { $type: 'bpmn:EndEvent', id: 'ee1' },
            { $type: 'bpmn:SequenceFlow', id: 'f1', sourceRef: 'se1', targetRef: 'ut1' },
            { $type: 'bpmn:SequenceFlow', id: 'f2', sourceRef: 'ut1', targetRef: 'ee1' },
          ],
        },
      ],
    };
    const issues = validate(root);
    // Should have no errors for a well-formed process
    const errors = issues.filter((i) => i.severity === 'error');
    expect(errors).toHaveLength(0);
  });

  it('runs only specified rules', () => {
    const root = {
      rootElements: [
        {
          $type: 'bpmn:Process',
          id: 'proc1',
          flowElements: [],
        },
      ],
    };
    const issues = validate(root, { rules: ['empty-process'] });
    expect(issues).toHaveLength(1);
    expect(issues[0]!.rule).toBe('empty-process');
  });

  it('ignores unknown rule names', () => {
    const root = { rootElements: [] };
    const issues = validate(root, { rules: ['nonexistent-rule'] });
    expect(issues).toHaveLength(0);
  });

  it('returns issues from multiple rules', () => {
    const root = {
      rootElements: [
        {
          $type: 'bpmn:Process',
          id: 'proc1',
          flowElements: [
            { $type: 'bpmn:UserTask', id: 'ut1' },
            { $type: 'bpmn:ServiceTask', id: 'st1' },
          ],
        },
      ],
    };
    const issues = validate(root, { rules: ['user-task-assignment', 'service-task-implementation'] });
    expect(issues).toHaveLength(2);
    const rules = issues.map((i) => i.rule);
    expect(rules).toContain('user-task-assignment');
    expect(rules).toContain('service-task-implementation');
  });

  it('validators record contains all 10 rules', () => {
    expect(Object.keys(validators)).toHaveLength(10);
    expect(validators['user-task-assignment']).toBeDefined();
    expect(validators['service-task-implementation']).toBeDefined();
    expect(validators['gateway-default-flow']).toBeDefined();
    expect(validators['start-event-required']).toBeDefined();
    expect(validators['end-event-required']).toBeDefined();
    expect(validators['empty-process']).toBeDefined();
    expect(validators['disconnected-element']).toBeDefined();
    expect(validators['sequence-flow-condition']).toBeDefined();
    expect(validators['script-task-format']).toBeDefined();
    expect(validators['missing-name']).toBeDefined();
  });

  it('handles empty root', () => {
    const issues = validate({});
    expect(issues).toHaveLength(0);
  });

  it('collects issues across multiple processes', () => {
    const root = {
      rootElements: [
        { $type: 'bpmn:Process', id: 'p1', flowElements: [] },
        { $type: 'bpmn:Process', id: 'p2', flowElements: [] },
      ],
    };
    const issues = validate(root, { rules: ['empty-process'] });
    expect(issues).toHaveLength(2);
  });
});
