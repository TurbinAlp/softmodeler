import type { ValidationIssue, Validator } from './types.js';
import { decisionOutputRequired } from './rules/dmn/decision-output-required.js';
import { inputExpressionRequired } from './rules/dmn/input-expression-required.js';
import { decisionRuleRequired } from './rules/dmn/decision-rule-required.js';
import { decisionMissingName } from './rules/dmn/decision-missing-name.js';

export const dmnValidators: Record<string, Validator> = {
  'decision-output-required': decisionOutputRequired,
  'input-expression-required': inputExpressionRequired,
  'decision-rule-required': decisionRuleRequired,
  'decision-missing-name': decisionMissingName,
};

export interface ValidateDmnOptions {
  rules?: string[];
}

/**
 * Runs the DMN rule set against a parsed dmn-moddle definitions root. Kept
 * separate from the BPMN `validate()` runner since DMN and BPMN have entirely
 * different element models.
 */
export function validateDmn(root: any, options?: ValidateDmnOptions): ValidationIssue[] {
  const rulesToRun = options?.rules ?? Object.keys(dmnValidators);
  const issues: ValidationIssue[] = [];

  for (const ruleName of rulesToRun) {
    const validator = dmnValidators[ruleName];
    if (validator) {
      issues.push(...validator(root));
    }
  }

  return issues;
}
