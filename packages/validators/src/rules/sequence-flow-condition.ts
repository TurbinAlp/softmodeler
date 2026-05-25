import type { ValidationIssue, Validator } from '../types.js';

export const sequenceFlowCondition: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];

    // Build a map of gateway default flows for quick lookup
    const defaultFlowIds = new Set<string>();
    for (const el of flowElements) {
      if (el.$type === 'bpmn:ExclusiveGateway' && el.default) {
        const defaultId = typeof el.default === 'string' ? el.default : el.default.id;
        if (defaultId) defaultFlowIds.add(defaultId);
      }
    }

    for (const el of flowElements) {
      if (el.$type !== 'bpmn:SequenceFlow') continue;

      // Check if source is an ExclusiveGateway
      const sourceRef = el.sourceRef;
      if (!sourceRef || sourceRef.$type !== 'bpmn:ExclusiveGateway') continue;

      // Skip if this is the default flow
      if (defaultFlowIds.has(el.id)) continue;

      // Check for missing condition
      if (!el.conditionExpression) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'warning',
          rule: 'sequence-flow-condition',
          message: 'SequenceFlow from ExclusiveGateway must have a conditionExpression or be the default flow',
        });
      }
    }
  }

  return issues;
};
