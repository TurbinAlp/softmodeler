export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  elementId: string;
  severity: ValidationSeverity;
  rule: string;
  message: string;
}

export type Validator = (root: any) => ValidationIssue[];
