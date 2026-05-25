# Modeler Core

The `@softmodeler/modeler-core` package provides the main canvas component and React hooks for interacting with the BPMN modeler.

## SoftModelerCanvas

The primary component that renders the BPMN modeling canvas.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `xml` | `string` | `undefined` | Initial BPMN 2.0 XML to render |
| `onSave` | `(xml: string) => void` | `undefined` | Callback invoked when the user saves |
| `onChange` | `(xml: string) => void` | `undefined` | Callback invoked on every diagram change |
| `readonly` | `boolean` | `false` | Disable editing |
| `children` | `ReactNode` | `undefined` | Child components with access to modeler hooks |

### Example

```tsx
<SoftModelerCanvas
  xml={bpmnXml}
  onSave={(xml) => saveToDisk(xml)}
  onChange={(xml) => setDirty(true)}
  readonly={false}
>
  <Toolbar />
  <PropertiesPanel />
</SoftModelerCanvas>
```

## Hooks

All hooks must be called inside a component rendered as a child of `SoftModelerCanvas`.

### useModeler

Returns the modeler instance with full access to the modeling API.

```tsx
import { useModeler } from "@softmodeler/modeler-core";

function ExportButton() {
  const modeler = useModeler();

  const handleExport = async () => {
    const { xml } = await modeler.saveXML({ format: true });
    downloadFile("diagram.bpmn", xml);
  };

  return <button onClick={handleExport}>Export</button>;
}
```

**Returns:** `ModelerInstance`

| Method | Description |
|--------|-------------|
| `saveXML(options?)` | Export the diagram as BPMN 2.0 XML |
| `saveSVG()` | Export the diagram as SVG |
| `importXML(xml)` | Import BPMN 2.0 XML into the canvas |
| `getDefinitions()` | Get the parsed BPMN definitions object |

### useSelection

Tracks the currently selected element(s) on the canvas.

```tsx
import { useSelection } from "@softmodeler/modeler-core";

function SelectionInfo() {
  const { selected, primary } = useSelection();

  if (!primary) return <p>No element selected</p>;

  return (
    <div>
      <p>Selected: {primary.id}</p>
      <p>Type: {primary.type}</p>
      <p>Total selected: {selected.length}</p>
    </div>
  );
}
```

**Returns:** `{ selected: Element[], primary: Element | null }`

### useElement

Returns the business object for a specific element by ID.

```tsx
import { useElement } from "@softmodeler/modeler-core";

function ElementDetails({ elementId }: { elementId: string }) {
  const element = useElement(elementId);

  if (!element) return null;

  return (
    <div>
      <p>Name: {element.name}</p>
      <p>Type: {element.$type}</p>
    </div>
  );
}
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `elementId` | `string` | The ID of the BPMN element to retrieve |

**Returns:** `BusinessObject | null`

### useCommandStack

Provides undo/redo functionality and command execution.

```tsx
import { useCommandStack } from "@softmodeler/modeler-core";

function UndoRedo() {
  const { undo, redo, canUndo, canRedo, execute } = useCommandStack();

  return (
    <div>
      <button onClick={undo} disabled={!canUndo}>Undo</button>
      <button onClick={redo} disabled={!canRedo}>Redo</button>
    </div>
  );
}
```

**Returns:**

| Property | Type | Description |
|----------|------|-------------|
| `undo` | `() => void` | Undo the last command |
| `redo` | `() => void` | Redo the last undone command |
| `canUndo` | `boolean` | Whether undo is available |
| `canRedo` | `boolean` | Whether redo is available |
| `execute` | `(command: string, context: object) => void` | Execute a modeling command |

### useEventBus

Subscribe to modeler events for custom integrations.

```tsx
import { useEventBus } from "@softmodeler/modeler-core";
import { useEffect } from "react";

function EventLogger() {
  const eventBus = useEventBus();

  useEffect(() => {
    const handler = (event: any) => {
      console.log("Element changed:", event.element.id);
    };

    eventBus.on("element.changed", handler);
    return () => eventBus.off("element.changed", handler);
  }, [eventBus]);

  return null;
}
```

**Returns:** `EventBus`

| Method | Description |
|--------|-------------|
| `on(event, callback)` | Subscribe to an event |
| `off(event, callback)` | Unsubscribe from an event |
| `fire(event, payload)` | Emit an event |

Common events: `element.changed`, `selection.changed`, `commandStack.changed`, `import.done`, `shape.added`, `shape.removed`.
