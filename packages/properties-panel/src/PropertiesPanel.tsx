import * as React from "react";
import {
  ScrollArea,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";
import { getProviders } from "./registry.js";
import { ValidationSection } from "./sections/ValidationSection.js";
import type { PropertySection } from "./types.js";

// Ensure built-in providers are registered
import "./init.js";

export interface PropertiesPanelProps {
  /** The currently selected BPMN element, or null if nothing is selected. */
  element: any | null;
  /** Callback fired when the user changes a property. */
  onPropertyChange: (changes: Record<string, any>) => void;
  /** Validation issues to display, filtered to the selected element. */
  validationIssues?: ValidationIssue[];
  /** Revision counter — forces re-render when element properties change in-place. */
  revision?: number;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  element,
  onPropertyChange,
  validationIssues = [],
}) => {
  if (!element) {
    return (
      <div className="flex h-full items-center justify-center bg-white p-4">
        <p className="text-body text-sm-gray-500">No element selected</p>
      </div>
    );
  }

  // bpmn-js shape elements store BPMN properties on element.businessObject.
  // Sections need the businessObject to read values like name, assignee, etc.
  const bo = element.businessObject ?? element;
  const elementType: string = element.type ?? bo.$type ?? "";
  const providers = getProviders(elementType);

  // Collect all sections from matching providers
  const sections: PropertySection[] = providers.flatMap((p) => p.sections);

  // Filter validation issues for this element
  const elementIssues = validationIssues.filter(
    (v) => v.elementId === (element.id ?? bo.id)
  );

  // Determine which accordion items should be open by default
  const defaultOpen = sections.map((s) => s.id);
  if (elementIssues.length > 0) {
    defaultOpen.push("validation");
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-sm-gray-200 px-4 py-3">
        <h2 className="text-body font-medium text-sm-gray-700">
          {bo.name || element.id || "Properties"}
        </h2>
        <p className="text-micro text-sm-gray-500">{elementType}</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-4">
          <Accordion type="multiple" defaultValue={defaultOpen}>
            {sections.map((section) => (
              <AccordionItem key={section.id} value={section.id}>
                <AccordionTrigger className="text-sm-gray-700">
                  {section.label}
                </AccordionTrigger>
                <AccordionContent>
                  <section.component
                    element={bo}
                    onChange={onPropertyChange}
                    validationIssues={elementIssues}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
            {elementIssues.length > 0 && (
              <AccordionItem value="validation">
                <AccordionTrigger className="text-sm-gray-700">
                  Validation ({elementIssues.length})
                </AccordionTrigger>
                <AccordionContent>
                  <ValidationSection
                    element={bo}
                    onChange={onPropertyChange}
                    validationIssues={elementIssues}
                  />
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>
      </ScrollArea>
    </div>
  );
};
