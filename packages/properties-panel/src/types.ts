import type { ValidationIssue } from "@softmodeler/validators";

/**
 * A single section within the properties panel for a given element type.
 */
export interface PropertySection {
  /** Unique identifier for the section. */
  id: string;
  /** Human-readable label shown as the accordion header. */
  label: string;
  /** React component that renders the section body. */
  component: React.FC<{
    element: any;
    onChange: (changes: Record<string, any>) => void;
    validationIssues?: ValidationIssue[];
  }>;
}

/**
 * A provider registers one or more sections for a specific BPMN element type.
 */
export interface PropertyProvider {
  /** The BPMN type this provider handles, e.g. 'bpmn:UserTask'. */
  type: string;
  /** Ordered list of sections to render for the element type. */
  sections: PropertySection[];
}
