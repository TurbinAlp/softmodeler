import type { ValidationIssue, Validator } from '../types.js';

const NAMEABLE_TYPES = new Set([
  'bpmn:UserTask',
  'bpmn:ServiceTask',
  'bpmn:ScriptTask',
  'bpmn:Task',
  'bpmn:SendTask',
  'bpmn:ReceiveTask',
  'bpmn:ManualTask',
  'bpmn:BusinessRuleTask',
  'bpmn:StartEvent',
  'bpmn:EndEvent',
  'bpmn:IntermediateCatchEvent',
  'bpmn:IntermediateThrowEvent',
  'bpmn:BoundaryEvent',
  'bpmn:ExclusiveGateway',
  'bpmn:ParallelGateway',
  'bpmn:InclusiveGateway',
  'bpmn:SubProcess',
  'bpmn:CallActivity',
]);

export const missingName: Validator = (root: any): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  const processes: any[] = root.rootElements ?? [];
  for (const process of processes) {
    if (process.$type !== 'bpmn:Process') continue;
    const flowElements: any[] = process.flowElements ?? [];
    for (const el of flowElements) {
      if (!NAMEABLE_TYPES.has(el.$type)) continue;
      if (!el.name) {
        issues.push({
          elementId: el.id ?? '',
          severity: 'info',
          rule: 'missing-name',
          message: `${el.$type.replace('bpmn:', '')} should have a name`,
        });
      }
    }
  }

  return issues;
};
