import { describe, it, expect } from "vitest";
import {
  PropertiesPanel,
  registerProvider,
  getProviders,
  clearProviders,
  GeneralSection,
  AssignmentSection,
  ImplementationSection,
  ScriptSection,
  GatewaySection,
  ListenerSection,
  MultiInstanceSection,
  AsyncSection,
  ConditionSection,
  ProcessSection,
  ValidationSection,
} from "../src/index.js";

describe("@softmodeler/properties-panel", () => {
  it("exports PropertiesPanel component", () => {
    expect(PropertiesPanel).toBeDefined();
    expect(typeof PropertiesPanel).toBe("function");
  });

  it("exports registerProvider function", () => {
    expect(registerProvider).toBeDefined();
    expect(typeof registerProvider).toBe("function");
  });

  it("exports getProviders function", () => {
    expect(getProviders).toBeDefined();
    expect(typeof getProviders).toBe("function");
  });

  it("exports clearProviders function", () => {
    expect(clearProviders).toBeDefined();
    expect(typeof clearProviders).toBe("function");
  });

  it("exports all section components", () => {
    expect(GeneralSection).toBeDefined();
    expect(AssignmentSection).toBeDefined();
    expect(ImplementationSection).toBeDefined();
    expect(ScriptSection).toBeDefined();
    expect(GatewaySection).toBeDefined();
    expect(ListenerSection).toBeDefined();
    expect(MultiInstanceSection).toBeDefined();
    expect(AsyncSection).toBeDefined();
    expect(ConditionSection).toBeDefined();
    expect(ProcessSection).toBeDefined();
    expect(ValidationSection).toBeDefined();
  });

  it("has built-in providers registered for bpmn:UserTask", () => {
    const providers = getProviders("bpmn:UserTask");
    expect(providers.length).toBeGreaterThan(0);
    const sectionIds = providers.flatMap((p) => p.sections.map((s) => s.id));
    expect(sectionIds).toContain("general");
    expect(sectionIds).toContain("assignment");
    expect(sectionIds).toContain("listeners");
    expect(sectionIds).toContain("multiInstance");
    expect(sectionIds).toContain("async");
  });

  it("has built-in providers registered for bpmn:ServiceTask", () => {
    const providers = getProviders("bpmn:ServiceTask");
    const sectionIds = providers.flatMap((p) => p.sections.map((s) => s.id));
    expect(sectionIds).toContain("general");
    expect(sectionIds).toContain("implementation");
  });

  it("has built-in providers registered for bpmn:ScriptTask", () => {
    const providers = getProviders("bpmn:ScriptTask");
    const sectionIds = providers.flatMap((p) => p.sections.map((s) => s.id));
    expect(sectionIds).toContain("general");
    expect(sectionIds).toContain("script");
  });

  it("has built-in providers registered for bpmn:ExclusiveGateway", () => {
    const providers = getProviders("bpmn:ExclusiveGateway");
    const sectionIds = providers.flatMap((p) => p.sections.map((s) => s.id));
    expect(sectionIds).toContain("general");
    expect(sectionIds).toContain("gateway");
  });

  it("has built-in providers registered for bpmn:SequenceFlow", () => {
    const providers = getProviders("bpmn:SequenceFlow");
    const sectionIds = providers.flatMap((p) => p.sections.map((s) => s.id));
    expect(sectionIds).toContain("general");
    expect(sectionIds).toContain("condition");
  });

  it("has built-in providers registered for bpmn:Process", () => {
    const providers = getProviders("bpmn:Process");
    const sectionIds = providers.flatMap((p) => p.sections.map((s) => s.id));
    expect(sectionIds).toContain("general");
    expect(sectionIds).toContain("process");
  });

  it("allows registering custom providers", () => {
    const customSection = {
      id: "custom",
      label: "Custom",
      component: (() => null) as React.FC<any>,
    };
    registerProvider({
      type: "bpmn:CustomTask",
      sections: [customSection],
    });
    const providers = getProviders("bpmn:CustomTask");
    expect(providers.length).toBe(1);
    expect(providers[0]!.sections[0]!.id).toBe("custom");
  });

  it("returns empty array for unregistered types", () => {
    const providers = getProviders("bpmn:UnknownElement");
    expect(providers).toEqual([]);
  });
});
