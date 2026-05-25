import type { ValidationIssue } from "@softmodeler/validators";

export interface SectionSummaryItem {
  label: string;
  value: string;
}

/**
 * A single section within the properties panel for a given element type.
 */
export interface PropertySection {
  /** Unique identifier for the section. */
  id: string;
  /** Human-readable label shown as the section header. */
  label: string;
  /** React component that renders the editable section body (inside modal). */
  component: React.FC<{
    element: any;
    onChange: (changes: Record<string, any>) => void;
    validationIssues?: ValidationIssue[];
  }>;
  /** Returns key-value pairs for the read-only sidebar summary. */
  getSummary?: (element: any) => SectionSummaryItem[];
  /** If provided, section is only shown when this returns true. */
  isVisible?: (element: any) => boolean;
  /** Contextual help text shown in the edit modal sidebar. */
  helpText?: string;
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
