import { describe, it, expect } from 'vitest';
import { userTaskAssignment } from '../../src/rules/user-task-assignment.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('user-task-assignment', () => {
  it('reports error when UserTask has no assignment', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    const issues = userTaskAssignment(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'ut1',
      severity: 'error',
      rule: 'user-task-assignment',
    });
  });

  it('passes when UserTask has assignee', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1', assignee: 'john' }]);
    expect(userTaskAssignment(root)).toHaveLength(0);
  });

  it('passes when UserTask has candidateUsers', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1', candidateUsers: 'john,jane' }]);
    expect(userTaskAssignment(root)).toHaveLength(0);
  });

  it('passes when UserTask has candidateGroups', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1', candidateGroups: 'managers' }]);
    expect(userTaskAssignment(root)).toHaveLength(0);
  });

  it('ignores non-UserTask elements', () => {
    const root = makeRoot([{ $type: 'bpmn:ServiceTask', id: 'st1' }]);
    expect(userTaskAssignment(root)).toHaveLength(0);
  });

  it('reports multiple UserTasks without assignment', () => {
    const root = makeRoot([
      { $type: 'bpmn:UserTask', id: 'ut1' },
      { $type: 'bpmn:UserTask', id: 'ut2' },
    ]);
    expect(userTaskAssignment(root)).toHaveLength(2);
  });

  it('handles empty rootElements', () => {
    expect(userTaskAssignment({ rootElements: [] })).toHaveLength(0);
  });

  it('handles missing rootElements', () => {
    expect(userTaskAssignment({})).toHaveLength(0);
  });

  it('handles process with no flowElements', () => {
    const root = { rootElements: [{ $type: 'bpmn:Process', id: 'p1' }] };
    expect(userTaskAssignment(root)).toHaveLength(0);
  });
});
