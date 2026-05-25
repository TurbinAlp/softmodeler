# Basic Modeler

A complete example of embedding the SoftModeler BPMN editor in a React application with a properties panel and validation.

## Full Example

```tsx
import { useState } from "react";
import { SoftModelerCanvas, useModeler } from "@softmodeler/modeler-core";
import { PropertiesPanel } from "@softmodeler/properties-panel";
import { validate, ValidationIssue } from "@softmodeler/validators";

const INITIAL_XML = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:flowable="http://flowable.org/bpmn"
             targetNamespace="http://softmodeler.com/bpmn">
  <process id="Process_1" name="My Process" isExecutable="true">
    <startEvent id="StartEvent_1" name="Start" />
  </process>
</definitions>`;

export default function App() {
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <SoftModelerCanvas xml={INITIAL_XML} onSave={handleSave}>
        <Toolbar />
        <PropertiesPanel position="right" width={350} />
      </SoftModelerCanvas>
    </div>
  );
}

function handleSave(xml: string) {
  const blob = new Blob([xml], { type: "application/xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "diagram.bpmn";
  a.click();
  URL.revokeObjectURL(url);
}
```

## Toolbar with Validation

```tsx
function Toolbar() {
  const modeler = useModeler();
  const [issues, setIssues] = useState<ValidationIssue[]>([]);

  const handleValidate = () => {
    const definitions = modeler.getDefinitions();
    const result = validate(definitions);
    setIssues(result);
  };

  const handleExportXml = async () => {
    const { xml } = await modeler.saveXML({ format: true });
    console.log(xml);
  };

  const handleExportSvg = async () => {
    const { svg } = await modeler.saveSVG();
    console.log(svg);
  };

  return (
    <div style={{ padding: "8px", borderBottom: "1px solid #ddd" }}>
      <button onClick={handleExportXml}>Export XML</button>
      <button onClick={handleExportSvg}>Export SVG</button>
      <button onClick={handleValidate}>Validate</button>

      {issues.length > 0 && (
        <ul style={{ margin: "8px 0", padding: "0 16px" }}>
          {issues.map((issue, i) => (
            <li key={i} style={{ color: issue.severity === "error" ? "red" : "orange" }}>
              [{issue.severity}] {issue.message} ({issue.elementId})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

## Project Setup

To set up a new project with the basic modeler:

### 1. Create the project

```bash
pnpm create vite my-modeler --template react-ts
cd my-modeler
```

### 2. Install dependencies

```bash
pnpm add @softmodeler/modeler-core @softmodeler/properties-panel @softmodeler/validators
```

### 3. Replace `src/App.tsx`

Copy the full example above into `src/App.tsx`.

### 4. Run the application

```bash
pnpm dev
```

::: info
The modeler canvas automatically fills its parent container. Make sure the parent element has an explicit height set (e.g., `height: 100vh`).
:::
