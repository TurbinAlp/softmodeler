import type { ValidationIssue, Validator } from '../types.js';

export const startEventRequired: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    const hasStartEvent = flowElements.some(
      (el: any) => el.$type === 'bpmn:StartEvent',
    );
    if (!hasStartEvent) {
      issues.push({
        elementId: process.id ?? '',
        severity: 'error',
        rule: 'start-event-required',
        message: 'Process must have at least one StartEvent',
      });
    }
  }

  return issues;
};
