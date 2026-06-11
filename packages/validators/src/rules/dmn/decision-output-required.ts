import type { ValidationIssue, Validator } from '../../types.js';

/**
 * Every decision backed by a decision table must declare at least one output
 * clause — without it the decision produces no result.
 */
export const decisionOutputRequired: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const drgElements: any[] = root.drgElement ?? [];
  for (const el of drgElements) {
    if (el.$type !== 'dmn:Decision') continue;
    const logic = el.decisionLogic;
    if (!logic || logic.$type !== 'dmn:DecisionTable') continue;
    const outputs: any[] = logic.output ?? [];
    if (outputs.length === 0) {
      issues.push({
        elementId: el.id ?? '',
        severity: 'error',
        rule: 'decision-output-required',
        message: 'Decision table must have at least one output',
      });
    }
  }

  return issues;
};
