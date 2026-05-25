/**
 * Registers all built-in property providers.
 * This module is imported for its side effects.
 */
import { registerProvider } from "./registry.js";
import { generalProviders } from "./providers/GeneralProvider.js";
import { userTaskProvider } from "./providers/UserTaskProvider.js";
import { serviceTaskProvider } from "./providers/ServiceTaskProvider.js";
import { scriptTaskProvider } from "./providers/ScriptTaskProvider.js";
import { gatewayProviders } from "./providers/GatewayProvider.js";
import { listenerProviders } from "./providers/ListenerProvider.js";
import { multiInstanceProviders } from "./providers/MultiInstanceProvider.js";
import { asyncProviders } from "./providers/AsyncProvider.js";
import { sequenceFlowProvider } from "./providers/SequenceFlowProvider.js";
import { processProvider } from "./providers/ProcessProvider.js";
import { eventDefinitionProviders } from "./providers/EventDefinitionProvider.js";
import { flowableTaskProvider } from "./providers/FlowableTaskProvider.js";
import { callActivityProvider } from "./providers/CallActivityProvider.js";
import { sendTaskProvider, receiveTaskProvider } from "./providers/SendReceiveProvider.js";
import { businessRuleProvider } from "./providers/BusinessRuleProvider.js";
import { textAnnotationProvider } from "./providers/TextAnnotationProvider.js";
import { poolProvider } from "./providers/PoolProvider.js";
import { laneProvider } from "./providers/LaneProvider.js";

// Register general providers for all element types
for (const provider of generalProviders) {
  registerProvider(provider);
}

// Register type-specific providers
registerProvider(userTaskProvider);
registerProvider(serviceTaskProvider);
registerProvider(flowableTaskProvider);
registerProvider(scriptTaskProvider);
registerProvider(callActivityProvider);
registerProvider(sendTaskProvider);
registerProvider(receiveTaskProvider);
registerProvider(businessRuleProvider);
registerProvider(textAnnotationProvider);

for (const provider of gatewayProviders) {
  registerProvider(provider);
}

for (const provider of eventDefinitionProviders) {
  registerProvider(provider);
}

for (const provider of listenerProviders) {
  registerProvider(provider);
}

for (const provider of multiInstanceProviders) {
  registerProvider(provider);
}

for (const provider of asyncProviders) {
  registerProvider(provider);
}

registerProvider(sequenceFlowProvider);
registerProvider(processProvider);
registerProvider(poolProvider);
registerProvider(laneProvider);
