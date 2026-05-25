# Custom Palette

This example demonstrates how to extend the modeler palette with custom items and how to register custom element renderers.

## Adding Custom Palette Items

Use the `registerPaletteProvider` function to add new entries to the modeling palette.

```tsx
import { registerPaletteProvider } from "@softmodeler/palette-extensions";

registerPaletteProvider({
  id: "custom-tasks",
  label: "Custom Tasks",
  entries: [
    {
      id: "create.http-task",
      label: "HTTP Task",
      icon: "http-icon",
      elementType: "bpmn:ServiceTask",
      properties: {
        "flowable:type": "http",
      },
    },
    {
      id: "create.dmn-task",
      label: "DMN Task",
      icon: "dmn-icon",
      elementType: "bpmn:ServiceTask",
      properties: {
        "flowable:type": "dmn",
      },
    },
    {
      id: "create.mail-task",
      label: "Mail Task",
      icon: "mail-icon",
      elementType: "bpmn:ServiceTask",
      properties: {
        "flowable:type": "mail",
      },
    },
  ],
});
```

### Palette Entry Properties

| Property | Type | Description |
|----------|------|-------------|
| `id` | `string` | Unique entry identifier |
| `label` | `string` | Display text in the palette |
| `icon` | `string` | Icon identifier or SVG path |
| `elementType` | `string` | BPMN element type to create |
| `properties` | `Record<string, string>` | Default properties set on creation |
| `group` | `string` | Palette group for visual organization |

## Custom Renderers

Custom renderers let you change how specific elements appear on the canvas.

```tsx
import { registerRenderer } from "@softmodeler/modeler-core";

registerRenderer({
  id: "http-task-renderer",
  targets: ["bpmn:ServiceTask"],

  canRender(element) {
    const bo = element.businessObject;
    return bo.get("flowable:type") === "http";
  },

  render(element, svgGroup) {
    const rect = svgCreate("rect", {
      x: 0,
      y: 0,
      width: element.width,
      height: element.height,
      rx: 10,
      ry: 10,
      fill: "#e8f4fd",
      stroke: "#1890ff",
      strokeWidth: 2,
    });

    svgAppend(svgGroup, rect);

    const text = svgCreate("text", {
      x: element.width / 2,
      y: element.height / 2,
      textAnchor: "middle",
      dominantBaseline: "central",
      fontSize: 12,
    });
    text.textContent = element.businessObject.name || "HTTP Task";

    svgAppend(svgGroup, text);

    return rect;
  },
});
```

### Renderer Interface

| Method | Description |
|--------|-------------|
| `canRender(element)` | Return `true` if this renderer handles the element |
| `render(element, svgGroup)` | Create and append SVG elements. Return the root shape. |

## Complete Example

Bringing together custom palette entries, a custom renderer, and the modeler:

```tsx
import { SoftModelerCanvas } from "@softmodeler/modeler-core";
import { PropertiesPanel } from "@softmodeler/properties-panel";
import { registerPaletteProvider } from "@softmodeler/palette-extensions";
import { registerRenderer } from "@softmodeler/modeler-core";

// Register custom palette entries
registerPaletteProvider({
  id: "flowable-tasks",
  label: "Flowable Tasks",
  entries: [
    {
      id: "create.http-task",
      label: "HTTP Task",
      icon: "http-icon",
      elementType: "bpmn:ServiceTask",
      properties: { "flowable:type": "http" },
      group: "flowable",
    },
    {
      id: "create.camel-task",
      label: "Camel Task",
      icon: "camel-icon",
      elementType: "bpmn:ServiceTask",
      properties: { "flowable:type": "camel" },
      group: "flowable",
    },
  ],
});

// Register a renderer for HTTP tasks
registerRenderer({
  id: "http-task-renderer",
  targets: ["bpmn:ServiceTask"],
  canRender(element) {
    return element.businessObject.get("flowable:type") === "http";
  },
  render(element, svgGroup) {
    // Custom rendering logic
    const rect = svgCreate("rect", {
      width: element.width,
      height: element.height,
      rx: 8,
      fill: "#f0f9ff",
      stroke: "#0284c7",
      strokeWidth: 2,
    });
    svgAppend(svgGroup, rect);
    return rect;
  },
});

export default function CustomPaletteApp() {
  return (
    <div style={{ height: "100vh" }}>
      <SoftModelerCanvas xml={initialXml}>
        <PropertiesPanel />
      </SoftModelerCanvas>
    </div>
  );
}
```

::: tip
Register palette providers and renderers before rendering `SoftModelerCanvas`. Registration calls made after the canvas mounts will not take effect until the next re-mount.
:::
