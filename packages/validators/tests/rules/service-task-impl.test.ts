import { describe, it, expect } from 'vitest';
import { serviceTaskImpl } from '../../src/rules/service-task-impl.js';

const makeRoot = (flowElements: any[]) => ({
  rootElements: [{ $type: 'bpmn:Process', id: 'proc1', flowElements }],
});

describe('service-task-implementation', () => {
  it('reports error when ServiceTask has no implementation', () => {
    const root = makeRoot([{ $type: 'bpmn:ServiceTask', id: 'st1' }]);
    const issues = serviceTaskImpl(root);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      elementId: 'st1',
      severity: 'error',
      rule: 'service-task-implementation',
    });
  });

  it('passes when ServiceTask has class', () => {
    const root = makeRoot([{ $type: 'bpmn:ServiceTask', id: 'st1', class: 'com.example.Foo' }]);
    expect(serviceTaskImpl(root)).toHaveLength(0);
  });

  it('passes when ServiceTask has expression', () => {
    const root = makeRoot([{ $type: 'bpmn:ServiceTask', id: 'st1', expression: '${myBean.exec()}' }]);
    expect(serviceTaskImpl(root)).toHaveLength(0);
  });

  it('passes when ServiceTask has delegateExpression', () => {
    const root = makeRoot([{ $type: 'bpmn:ServiceTask', id: 'st1', delegateExpression: '${myDelegate}' }]);
    expect(serviceTaskImpl(root)).toHaveLength(0);
  });

  it('passes when ServiceTask has type', () => {
    const root = makeRoot([{ $type: 'bpmn:ServiceTask', id: 'st1', type: 'http' }]);
    expect(serviceTaskImpl(root)).toHaveLength(0);
  });

  it('ignores non-ServiceTask elements', () => {
    const root = makeRoot([{ $type: 'bpmn:UserTask', id: 'ut1' }]);
    expect(serviceTaskImpl(root)).toHaveLength(0);
  });

  it('handles missing rootElements', () => {
    expect(serviceTaskImpl({})).toHaveLength(0);
  });
});
