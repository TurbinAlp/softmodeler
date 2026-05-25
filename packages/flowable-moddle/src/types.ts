/**
 * TypeScript interfaces mirroring the Flowable BPMN moddle descriptor types.
 */

export interface FlowableAssignable {
  assignee?: string;
  candidateUsers?: string;
  candidateGroups?: string;
  dueDate?: string;
  formKey?: string;
  priority?: string;
  owner?: string;
  category?: string;
}

export interface FlowableExecutable {
  class?: string;
  expression?: string;
  delegateExpression?: string;
  resultVariableName?: string;
  type?: string;
  skipExpression?: string;
}

export interface FlowableScriptExecutable {
  autoStoreVariables?: boolean;
  resultVariable?: string;
}

export interface FlowableField {
  name?: string;
  stringValue?: string;
  expression?: string;
  string?: string;
}

export interface FlowableExecutionListener {
  event?: string;
  class?: string;
  expression?: string;
  delegateExpression?: string;
  fields?: FlowableField[];
}

export interface FlowableTaskListener {
  event?: string;
  class?: string;
  expression?: string;
  delegateExpression?: string;
  fields?: FlowableField[];
}

export interface FlowableValue {
  id?: string;
  name?: string;
}

export interface FlowableFormProperty {
  id?: string;
  name?: string;
  type?: string;
  expression?: string;
  variable?: string;
  default?: string;
  defaultExpression?: string;
  required?: string;
  readable?: string;
  writable?: string;
  datePattern?: string;
  values?: FlowableValue[];
}

export interface FlowableHttpRequestHandler {
  class?: string;
  delegateExpression?: string;
}

export interface FlowableHttpResponseHandler {
  class?: string;
  delegateExpression?: string;
}

export interface FlowableIn {
  source?: string;
  sourceExpression?: string;
  target?: string;
  variables?: string;
}

export interface FlowableOut {
  source?: string;
  sourceExpression?: string;
  target?: string;
  variables?: string;
}

export interface FlowableAsyncCapable {
  async?: boolean;
  asyncBefore?: boolean;
  asyncAfter?: boolean;
  exclusive?: boolean;
}

export interface FlowableCollectable {
  collection?: string;
  elementVariable?: string;
}

export interface FlowableProcess {
  candidateStarterUsers?: string;
  candidateStarterGroups?: string;
  historyTimeToLive?: string;
}

export interface FlowableFailedJobRetryTimeCycle {
  body?: string;
}
