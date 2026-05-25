import type { ValidationIssue, Validator } from './types.js';
import { userTaskAssignment } from './rules/user-task-assignment.js';
import { serviceTaskImpl } from './rules/service-task-impl.js';
import { gatewayDefaultFlow } from './rules/gateway-default-flow.js';
import { startEventRequired } from './rules/start-event-required.js';
import { endEventRequired } from './rules/end-event-required.js';
import { emptyProcess } from './rules/empty-process.js';
import { disconnectedElement } from './rules/disconnected-element.js';
import { sequenceFlowCondition } from './rules/sequence-flow-condition.js';
import { scriptTaskFormat } from './rules/script-task-format.js';
import { missingName } from './rules/missing-name.js';

export const validators: Record<string, Validator> = {
  'user-task-assignment': userTaskAssignment,
  'service-task-implementation': serviceTaskImpl,
  'gateway-default-flow': gatewayDefaultFlow,
  'start-event-required': startEventRequired,
  'end-event-required': endEventRequired,
  'empty-process': emptyProcess,
  'disconnected-element': disconnectedElement,
  'sequence-flow-condition': sequenceFlowCondition,
  'script-task-format': scriptTaskFormat,
  'missing-name': missingName,
};

export interface ValidateOptions {
  rules?: string[];
}

export function validate(root: any, options?: ValidateOptions): ValidationIssue[] {
  const rulesToRun = options?.rules ?? Object.keys(validators);
  const issues: ValidationIssue[] = [];

  for (const ruleName of rulesToRun) {
    const validator = validators[ruleName];
    if (validator) {
      issues.push(...validator(root));
    }
  }

  return issues;
}
