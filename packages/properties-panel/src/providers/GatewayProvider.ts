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
      },
    ],
  })
);
