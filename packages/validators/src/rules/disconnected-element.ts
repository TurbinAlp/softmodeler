import type { ValidationIssue, Validator } from '../types.js';

const EXEMPT_TYPES = new Set([
  'bpmn:StartEvent',
  'bpmn:EndEvent',
  'bpmn:BoundaryEvent',
]);

export const disconnectedElement: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];

    for (const el of flowElements) {
      // Skip sequence flows themselves
      if (el.$type === 'bpmn:SequenceFlow') continue;

      const incoming: any[] = el.incoming ?? [];
      const outgoing: any[] = el.outgoing ?? [];

      if (EXEMPT_TYPES.has(el.$type)) {
        // StartEvent needs outgoing, EndEvent needs incoming, BoundaryEvent needs outgoing
        if (el.$type === 'bpmn:StartEvent' && outgoing.length === 0) {
          issues.push({
            elementId: el.id ?? '',
            severity: 'warning',
            rule: 'disconnected-element',
            message: 'StartEvent has no outgoing connections',
          });
        } else if (el.$type === 'bpmn:EndEvent' && incoming.length === 0) {
          issues.push({
            elementId: el.id ?? '',
            severity: 'warning',
            rule: 'disconnected-element',
            message: 'EndEvent has no incoming connections',
          });
        } else if (el.$type === 'bpmn:BoundaryEvent' && outgoing.length === 0) {
          issues.push({
            elementId: el.id ?? '',
            severity: 'warning',
            rule: 'disconnected-element',
            message: 'BoundaryEvent has no outgoing connections',
          });
        }
        continue;
      }

      // Non-exempt elements must have both incoming and outgoing
      if (incoming.length === 0 && outgoing.length === 0) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'warning',
          rule: 'disconnected-element',
          message: 'Element has no incoming or outgoing connections',
        });
      }
    }
  }

  return issues;
};
