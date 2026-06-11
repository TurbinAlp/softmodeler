import type { ValidationIssue, Validator } from '../../types.js';

/**
 * A decision table with no rules can never match anything. Flag it so the
 * author adds at least one rule row.
 */
export const decisionRuleRequired: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const drgElements: any[] = root.drgElement ?? [];
  for (const el of drgElements) {
    if (el.$type !== 'dmn:Decision') continue;
    const logic = el.decisionLogic;
    if (!logic || logic.$type !== 'dmn:DecisionTable') continue;
    const rules: any[] = logic.rule ?? [];
    if (rules.length === 0) {
      issues.push({
        elementId: el.id ?? '',
        severity: 'warning',
        rule: 'decision-rule-required',
        message: 'Decision table should have at least one rule',
      });
    }
  }

  return issues;
};
