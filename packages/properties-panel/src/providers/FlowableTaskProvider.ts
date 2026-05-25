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

function getFlowableType(el: any): string {
  const bo = el?.businessObject ?? el;
  return bo?.get?.("flowable:type") ?? bo?.$attrs?.["flowable:type"] ?? bo?.type ?? "";
}

function withTypeGuard(
  flowableType: string,
  Section: React.FC<any>,
): React.FC<any> {
  const Guarded: React.FC<any> = (props) => {
    if (getFlowableType(props.element) !== flowableType) return null;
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
    isVisible: (el: any) => getFlowableType(el) === "http",
    getSummary: (el: any) => {
      const bo = el.businessObject ?? el;
      const ft = getFlowableType(el);
      if (ft !== "http") return [];
      const ext = bo.extensionElements?.values ?? [];
      const cfg = ext.find((e: any) => e.$type === "flowable:HttpTaskConfig") ?? {};
      return [
        { label: "Task Type", value: "HTTP" },
        { label: "Method", value: cfg.method ?? "" },
        { label: "URL", value: cfg.url ?? "" },
      ];
    },
    helpText:
      "Configures a Flowable HTTP task, which sends an HTTP request as part of the process. Set the method, URL, headers, and how the response is mapped to process variables.",
  },
  {
    id: "mailTask",
    label: "Mail Configuration",
    component: withTypeGuard("mail", MailTaskSection),
    isVisible: (el: any) => getFlowableType(el) === "mail",
    getSummary: (el: any) => {
      const bo = el.businessObject ?? el;
      const ft = getFlowableType(el);
      if (ft !== "mail") return [];
      const ext = bo.extensionElements?.values ?? [];
      const cfg = ext.find((e: any) => e.$type === "flowable:MailTaskConfig") ?? {};
      return [
        { label: "Task Type", value: "Mail" },
        { label: "To", value: cfg.to ?? "" },
        { label: "Subject", value: cfg.subject ?? "" },
      ];
    },
    helpText:
      "Configures a Flowable mail task, which sends an email as part of the process. Specify the recipient, subject, and body — all fields support expression language.",
  },
  {
    id: "dmnTask",
    label: "DMN Configuration",
    component: withTypeGuard("dmn", DmnTaskSection),
    isVisible: (el: any) => getFlowableType(el) === "dmn",
    getSummary: (el: any) => {
      const bo = el.businessObject ?? el;
      const ft = getFlowableType(el);
      if (ft !== "dmn") return [];
      const ext = bo.extensionElements?.values ?? [];
      const cfg = ext.find((e: any) => e.$type === "flowable:DmnTaskConfig") ?? {};
      return [
        { label: "Task Type", value: "DMN" },
        { label: "Decision Table Key", value: cfg.decisionTableReferenceKey ?? "" },
      ];
    },
    helpText:
      "Configures a Flowable DMN task, which evaluates a DMN decision table as part of the process. The referenced decision table key is resolved at runtime and its results are stored in process variables.",
  },
  {
    id: "camelTask",
    label: "Camel Configuration",
    component: withTypeGuard("camel", CamelTaskSection),
    isVisible: (el: any) => getFlowableType(el) === "camel",
    getSummary: (el: any) => {
      const bo = el.businessObject ?? el;
      const ft = getFlowableType(el);
      if (ft !== "camel") return [];
      const ext = bo.extensionElements?.values ?? [];
      const cfg = ext.find((e: any) => e.$type === "flowable:CamelTaskConfig") ?? {};
      return [
        { label: "Task Type", value: "Camel" },
        { label: "Camel Context", value: cfg.camelContext ?? "" },
      ];
    },
    helpText:
      "Configures a Flowable Camel task, which routes a message through an Apache Camel route as part of the process. The Camel context and route are resolved at runtime.",
  },
];

export const flowableTaskProvider: PropertyProvider = {
  type: "bpmn:ServiceTask",
  sections: flowableTaskSections,
};
