import type { ValidationIssue, Validator } from '../types.js';

export const emptyProcess: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    if (flowElements.length === 0) {
      issues.push({
        elementId: process.id ?? '',
        severity: 'error',
        rule: 'empty-process',
        message: 'Process must have at least one flow element',
      });
    }
  }

  return issues;
};
