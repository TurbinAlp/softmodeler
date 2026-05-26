import type { ValidationIssue, Validator } from '../types.js';

/**
 * Find outgoing sequence flows for an element by scanning all flows
 * in the process. More reliable than el.outgoing references which may
 * be unresolved after import.
 */
function findOutgoingFlows(flowElements: any[], elementId: string): any[] {
  return flowElements.filter((el: any) => {
    if (el.$type !== 'bpmn:SequenceFlow') return false;
    const sourceId = el.sourceRef?.id ?? (typeof el.sourceRef === 'string' ? el.sourceRef : '');
    return sourceId === elementId;
  });
}

function collectFlowElements(container: any): any[] {
  const elements: any[] = container.flowElements ?? [];
  const result: any[] = [...elements];
  for (const el of elements) {
    if (el.$type === 'bpmn:SubProcess' && el.flowElements) {
      result.push(...collectFlowElements(el));
    }
  }
  return result;
}

export const gatewayDefaultFlow: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const allFlowElements = collectFlowElements(process);

    for (const el of allFlowElements) {
      if (el.$type !== 'bpmn:ExclusiveGateway') continue;

      const outgoing = findOutgoingFlows(allFlowElements, el.id ?? '');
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
