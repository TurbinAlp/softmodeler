// Core
export { PropertiesPanel } from "./PropertiesPanel.js";
export type { PropertiesPanelProps } from "./PropertiesPanel.js";

// Types
export type { PropertySection, PropertyProvider } from "./types.js";

// Registry
export { registerProvider, getProviders, clearProviders } from "./registry.js";

// Sections (for custom composition)
export { GeneralSection } from "./sections/GeneralSection.js";
export { AssignmentSection } from "./sections/AssignmentSection.js";
export { ImplementationSection } from "./sections/ImplementationSection.js";
export { ScriptSection } from "./sections/ScriptSection.js";
export { GatewaySection } from "./sections/GatewaySection.js";
export { ListenerSection } from "./sections/ListenerSection.js";
export { MultiInstanceSection } from "./sections/MultiInstanceSection.js";
export { AsyncSection } from "./sections/AsyncSection.js";
export { ConditionSection } from "./sections/ConditionSection.js";
export { ProcessSection } from "./sections/ProcessSection.js";
export { ValidationSection } from "./sections/ValidationSection.js";

// Providers (for reference / re-registration)
export { generalProviders } from "./providers/GeneralProvider.js";
export { userTaskProvider } from "./providers/UserTaskProvider.js";
export { serviceTaskProvider } from "./providers/ServiceTaskProvider.js";
export { scriptTaskProvider } from "./providers/ScriptTaskProvider.js";
export { gatewayProviders } from "./providers/GatewayProvider.js";
export { listenerProviders } from "./providers/ListenerProvider.js";
export { multiInstanceProviders } from "./providers/MultiInstanceProvider.js";
export { asyncProviders } from "./providers/AsyncProvider.js";
export { sequenceFlowProvider } from "./providers/SequenceFlowProvider.js";
export { processProvider } from "./providers/ProcessProvider.js";

// Side-effect: register built-in providers
import "./init.js";
