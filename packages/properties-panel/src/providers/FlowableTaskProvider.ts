import type { PropertyProvider, PropertySection } from "../types.js";
import { HttpTaskSection } from "../sections/HttpTaskSection.js";
import { MailTaskSection } from "../sections/MailTaskSection.js";
import { DmnTaskSection } from "../sections/DmnTaskSection.js";
import { CamelTaskSection } from "../sections/CamelTaskSection.js";

/**
 * Flowable task providers are registered for bpmn:ServiceTask.
 * The sections detect the flowable:type at render time and show
 * the appropriate fields. We register a single provider that
 * includes all Flowable task sections — each section internally
 * checks if it applies to the current element.
 */

function withTypeGuard(
  flowableType: string,
  Section: React.FC<any>,
): React.FC<any> {
  const Guarded: React.FC<any> = (props) => {
    const bo = props.element?.businessObject ?? props.element;
    const ft = bo?.get?.("flowable:type") ?? bo?.$attrs?.["flowable:type"] ?? bo?.type;
    if (ft !== flowableType) return null;
    return Section(props);
  };
  Guarded.displayName = `${flowableType}Guard`;
  return Guarded;
}

const flowableTaskSections: PropertySection[] = [
  {
    id: "httpTask",
    label: "HTTP Configuration",
    component: withTypeGuard("http", HttpTaskSection),
  },
  {
    id: "mailTask",
    label: "Mail Configuration",
    component: withTypeGuard("mail", MailTaskSection),
  },
  {
    id: "dmnTask",
    label: "DMN Configuration",
    component: withTypeGuard("dmn", DmnTaskSection),
  },
  {
    id: "camelTask",
    label: "Camel Configuration",
    component: withTypeGuard("camel", CamelTaskSection),
  },
];

export const flowableTaskProvider: PropertyProvider = {
  type: "bpmn:ServiceTask",
  sections: flowableTaskSections,
};
