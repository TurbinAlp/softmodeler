import type { ValidationIssue, Validator } from '../types.js';

export const endEventRequired: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    const hasEndEvent = flowElements.some(
      (el: any) => el.$type === 'bpmn:EndEvent',
    );
    if (!hasEndEvent) {
      issues.push({
        elementId: process.id ?? '',
        severity: 'warning',
        rule: 'end-event-required',
        message: 'Process must have at least one EndEvent',
      });
    }
  }

  return issues;
};
