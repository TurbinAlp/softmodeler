import type { PropertyProvider } from "./types.js";

/**
 * Internal registry mapping BPMN element types to their property providers.
 */
const providerRegistry = new Map<string, PropertyProvider[]>();

/**
 * Register a property provider for a given BPMN element type.
 * Multiple providers may be registered for the same type; their sections
 * will be concatenated in registration order.
 */
export function registerProvider(provider: PropertyProvider): void {
  const existing = providerRegistry.get(provider.type);
  if (existing) {
    existing.push(provider);
  } else {
    providerRegistry.set(provider.type, [provider]);
  }
}

/**
 * Retrieve all providers registered for a given BPMN element type.
 */
export function getProviders(type: string): PropertyProvider[] {
  return providerRegistry.get(type) ?? [];
}

/**
 * Clear all registered providers. Useful for testing.
 */
export function clearProviders(): void {
  providerRegistry.clear();
}
