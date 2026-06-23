# Getting Started

This guide walks you through installing Softflow and rendering your first BPMN diagram.

## Prerequisites

- **Node.js** 22 or later
- **pnpm** package manager

## Installation

Install the core packages from npm:

```bash
pnpm add @softflow/modeler-core @softflow/properties-panel @softflow/validators
```

## Quick Start

### 1. Import the modeler

```tsx
import { SoftflowCanvas } from "@softflow/modeler-core";
import { PropertiesPanel } from "@softflow/properties-panel";
```

### 2. Render the canvas

```tsx
function App() {
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <SoftflowCanvas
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
             targetNamespace="http://softflow.com/bpmn">
  <process id="Process_1" name="My Process" isExecutable="true">
    <startEvent id="StartEvent_1" />
  </process>
</definitions>`;
```

::: tip
Softflow automatically includes the Flowable namespace in new diagrams. You do not need to declare it manually when creating diagrams through the UI.
:::

## Basic Usage

The `SoftflowCanvas` component is the main entry point. It renders the BPMN diagram and exposes the modeling API through React hooks.

```tsx
import { SoftflowCanvas, useModeler } from "@softflow/modeler-core";

function ModelerApp() {
  return (
    <SoftflowCanvas xml={initialBpmnXml}>
      <Toolbar />
    </SoftflowCanvas>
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
