# Getting Started

This guide walks you through installing SoftModeler and rendering your first BPMN diagram.

## Prerequisites

- **Node.js** 22 or later
- **pnpm** package manager

## Installation

Install the core packages from npm:

```bash
pnpm add @softmodeler/modeler-core @softmodeler/properties-panel @softmodeler/validators
```

## Quick Start

### 1. Import the modeler

```tsx
import { SoftModelerCanvas } from "@softmodeler/modeler-core";
import { PropertiesPanel } from "@softmodeler/properties-panel";
```

### 2. Render the canvas

```tsx
function App() {
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <SoftModelerCanvas
        xml={initialBpmnXml}
        onSave={(xml) => console.log("Saved:", xml)}
      />
      <PropertiesPanel />
    </div>
  );
}
```

### 3. Provide initial BPMN XML

You can start with an empty diagram or load existing XML:

```tsx
const initialBpmnXml = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:flowable="http://flowable.org/bpmn"
             targetNamespace="http://softmodeler.com/bpmn">
  <process id="Process_1" name="My Process" isExecutable="true">
    <startEvent id="StartEvent_1" />
  </process>
</definitions>`;
```

::: tip
SoftModeler automatically includes the Flowable namespace in new diagrams. You do not need to declare it manually when creating diagrams through the UI.
:::

## Basic Usage

The `SoftModelerCanvas` component is the main entry point. It renders the BPMN diagram and exposes the modeling API through React hooks.

```tsx
import { SoftModelerCanvas, useModeler } from "@softmodeler/modeler-core";

function ModelerApp() {
  return (
    <SoftModelerCanvas xml={initialBpmnXml}>
      <Toolbar />
    </SoftModelerCanvas>
  );
}

function Toolbar() {
  const modeler = useModeler();

  const handleExport = async () => {
    const { xml } = await modeler.saveXML({ format: true });
    console.log(xml);
  };

  return <button onClick={handleExport}>Export XML</button>;
}
```

## Next Steps

- Learn about [Flowable Extensions](/guide/flowable-extensions) to configure Flowable-specific properties
- Explore the [API Reference](/api/modeler-core) for all available hooks and components
- See [Examples](/examples/basic-modeler) for complete, working setups
