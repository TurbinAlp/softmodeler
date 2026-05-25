import type { ValidationIssue, Validator } from '../types.js';

export const serviceTaskImpl: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    for (const el of flowElements) {
      if (el.$type !== 'bpmn:ServiceTask') continue;
      const hasClass = !!el.class;
      const hasExpression = !!el.expression;
      const hasDelegateExpression = !!el.delegateExpression;
      const hasType = !!el.type;
      if (!hasClass && !hasExpression && !hasDelegateExpression && !hasType) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'error',
          rule: 'service-task-implementation',
          message: 'ServiceTask must have a class, expression, delegateExpression, or type',
        });
      }
    }
  }

  return issues;
};
