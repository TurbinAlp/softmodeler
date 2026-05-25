import type { PropertyProvider } from "../types.js";
import { GatewaySection } from "../sections/GatewaySection.js";

const gatewayTypes = [
  "bpmn:ExclusiveGateway",
  "bpmn:InclusiveGateway",
];

export const gatewayProviders: PropertyProvider[] = gatewayTypes.map(
  (type) => ({
    type,
    sections: [
      {
        id: "gateway",
        label: "Gateway",
        component: GatewaySection,
        getSummary: (el: any) => {
          const bo = el.businessObject ?? el;
          const defaultFlow = bo.default?.id ?? "";
          return [{ label: "Default Flow", value: defaultFlow }];
        },
        helpText:
          "The gateway controls how the process flow splits or merges. For exclusive and inclusive gateways you can designate a default outgoing sequence flow that is taken when no other condition evaluates to true.",
      },
    ],
  })
);
