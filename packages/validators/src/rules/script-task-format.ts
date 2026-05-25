import type { ValidationIssue, Validator } from '../types.js';

export const scriptTaskFormat: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    for (const el of flowElements) {
      if (el.$type !== 'bpmn:ScriptTask') continue;
      if (!el.scriptFormat) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'error',
          rule: 'script-task-format',
          message: 'ScriptTask must have a scriptFormat specified',
        });
      }
    }
  }

  return issues;
};
