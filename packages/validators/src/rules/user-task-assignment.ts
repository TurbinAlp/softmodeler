import type { ValidationIssue, Validator } from '../types.js';

export const userTaskAssignment: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    for (const el of flowElements) {
      if (el.$type !== 'bpmn:UserTask') continue;
      const hasAssignee = !!el.assignee;
      const hasCandidateUsers = !!el.candidateUsers;
      const hasCandidateGroups = !!el.candidateGroups;
      if (!hasAssignee && !hasCandidateUsers && !hasCandidateGroups) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'error',
          rule: 'user-task-assignment',
          message: 'UserTask must have an assignee, candidateUsers, or candidateGroups',
        });
      }
    }
  }

  return issues;
};
