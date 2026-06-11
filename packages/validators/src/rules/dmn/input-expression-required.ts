import type { ValidationIssue, Validator } from '../../types.js';

/**
 * Each decision-table input column needs an input expression — an empty one
 * means the rule conditions in that column have nothing to test against.
 */
export const inputExpressionRequired: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const drgElements: any[] = root.drgElement ?? [];
  for (const el of drgElements) {
    if (el.$type !== 'dmn:Decision') continue;
    const logic = el.decisionLogic;
    if (!logic || logic.$type !== 'dmn:DecisionTable') continue;
    const inputs: any[] = logic.input ?? [];
    for (const input of inputs) {
      const text: string | undefined = input.inputExpression?.text;
      if (!text || !text.trim()) {
        issues.push({
          elementId: input.id ?? el.id ?? '',
          severity: 'warning',
          rule: 'input-expression-required',
          message: 'Decision table input is missing an input expression',
        });
      }
    }
  }

  return issues;
};
