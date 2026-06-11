import type { ValidationIssue, Validator } from '../../types.js';

/**
 * Decisions should be named — the name is what Flowable and downstream
 * processes reference, and it labels the node in the DRD.
 */
export const decisionMissingName: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const drgElements: any[] = root.drgElement ?? [];
  for (const el of drgElements) {
    if (el.$type !== 'dmn:Decision') continue;
    if (!el.name) {
      issues.push({
        elementId: el.id ?? '',
        severity: 'info',
        rule: 'decision-missing-name',
        message: 'Decision should have a name',
      });
    }
  }

  return issues;
};
