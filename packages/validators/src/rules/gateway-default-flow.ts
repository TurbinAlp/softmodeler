import type { ValidationIssue, Validator } from '../types.js';

export const gatewayDefaultFlow: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];

    for (const el of flowElements) {
      if (el.$type !== 'bpmn:ExclusiveGateway') continue;
      const outgoing: any[] = el.outgoing ?? [];
      if (outgoing.length < 2) continue;

      const hasConditionalFlows = outgoing.some(
        (flow: any) => !!flow.conditionExpression,
      );

      if (hasConditionalFlows && !el.default) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'warning',
          rule: 'gateway-default-flow',
          message: 'ExclusiveGateway with conditional flows should have a default flow',
        });
      }
    }
  }

  return issues;
};
