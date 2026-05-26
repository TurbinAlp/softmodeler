import type { ValidationIssue, Validator } from '../types.js';

/**
 * Build incoming/outgoing connection maps by scanning SequenceFlow elements
 * directly. This is more reliable than checking el.incoming/el.outgoing
 * references on the business object, which may be unresolved after import.
 */
function buildConnectionMaps(flowElements: any[]): {
  incomingMap: Map<string, number>;
  outgoingMap: Map<string, number>;
} {
  const incomingMap = new Map<string, number>();
  const outgoingMap = new Map<string, number>();

  for (const el of flowElements) {
    if (el.$type !== 'bpmn:SequenceFlow') continue;
    const sourceId = el.sourceRef?.id ?? (typeof el.sourceRef === 'string' ? el.sourceRef : '');
    const targetId = el.targetRef?.id ?? (typeof el.targetRef === 'string' ? el.targetRef : '');
    if (sourceId) outgoingMap.set(sourceId, (outgoingMap.get(sourceId) ?? 0) + 1);
    if (targetId) incomingMap.set(targetId, (incomingMap.get(targetId) ?? 0) + 1);
  }

  return { incomingMap, outgoingMap };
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

export const disconnectedElement: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;

    const allFlowElements = collectFlowElements(process);
    const { incomingMap, outgoingMap } = buildConnectionMaps(allFlowElements);

    for (const el of allFlowElements) {
      if (el.$type === 'bpmn:SequenceFlow') continue;

      const elId = el.id ?? '';
      const hasIncoming = (incomingMap.get(elId) ?? 0) > 0;
      const hasOutgoing = (outgoingMap.get(elId) ?? 0) > 0;

      if (el.$type === 'bpmn:StartEvent') {
        if (!hasOutgoing) {
          issues.push({
            elementId: elId,
            severity: 'warning',
            rule: 'disconnected-element',
            message: 'StartEvent has no outgoing connections',
          });
        }
        continue;
      }

      if (el.$type === 'bpmn:EndEvent') {
        if (!hasIncoming) {
          issues.push({
            elementId: elId,
            severity: 'warning',
            rule: 'disconnected-element',
            message: 'EndEvent has no incoming connections',
          });
        }
        continue;
      }

      if (el.$type === 'bpmn:BoundaryEvent') {
        if (!hasOutgoing) {
          issues.push({
            elementId: elId,
            severity: 'warning',
            rule: 'disconnected-element',
            message: 'BoundaryEvent has no outgoing connections',
          });
        }
        continue;
      }

      // Non-exempt elements must have both incoming and outgoing
      if (!hasIncoming && !hasOutgoing) {
        issues.push({
          elementId: elId,
          severity: 'warning',
          rule: 'disconnected-element',
          message: 'Element has no incoming or outgoing connections',
        });
      }
    }
  }

  return issues;
};
