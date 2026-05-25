# Properties Panel

The `@softmodeler/properties-panel` package provides a configurable properties panel for editing BPMN element attributes, including Flowable extensions.

## PropertiesPanel

The main component that renders the properties editing UI.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `position` | `"left" \| "right"` | `"right"` | Panel placement relative to the canvas |
| `width` | `number` | `320` | Panel width in pixels |
| `providers` | `PropertyProvider[]` | built-in | Custom property providers |
| `collapsed` | `boolean` | `false` | Whether the panel starts collapsed |
| `onPropertyChange` | `(elementId: string, property: string, value: any) => void` | `undefined` | Callback on property edits |

### Example

```tsx
import { PropertiesPanel } from "@softmodeler/properties-panel";

function App() {
  return (
    <SoftModelerCanvas xml={bpmnXml}>
      <PropertiesPanel
        position="right"
        width={400}
        onPropertyChange={(id, prop, value) => {
          console.log(`${id}.${prop} = ${value}`);
        }}
      />
    </SoftModelerCanvas>
  );
}
```

## PropertyProvider

A `PropertyProvider` defines a group of property fields for specific element types.

```ts
interface PropertyProvider {
  /** Unique provider identifier */
  id: string;
  /** Display label for the property group */
  label: string;
  /** BPMN element types this provider applies to */
  targets: string[];
  /** Priority for ordering (higher = earlier). Default: 0 */
  priority?: number;
  /** Property field definitions */
  fields: PropertyField[];
}
```

### PropertyField

```ts
interface PropertyField {
  /** Property key on the business object */
  property: string;
  /** Display label */
  label: string;
  /** Field type */
  type: "text" | "textarea" | "select" | "checkbox" | "number";
  /** Options for select fields */
  options?: { label: string; value: string }[];
  /** Validation function */
  validate?: (value: any) => string | null;
}
```

## registerProvider

Register a custom property provider at runtime.

```ts
import { registerProvider } from "@softmodeler/properties-panel";

registerProvider({
  id: "custom-service-props",
  label: "Custom Service Configuration",
  targets: ["bpmn:ServiceTask"],
  priority: 10,
  fields: [
    {
      property: "retryCount",
      label: "Retry Count",
      type: "number",
      validate: (value) =>
        value < 0 ? "Retry count must be non-negative" : null,
    },
    {
      property: "timeout",
      label: "Timeout (ms)",
      type: "number",
    },
    {
      property: "environment",
      label: "Environment",
      type: "select",
      options: [
        { label: "Development", value: "dev" },
        { label: "Staging", value: "staging" },
        { label: "Production", value: "prod" },
      ],
    },
  ],
});
```

## Customization Examples

### Adding a Custom Tab

```tsx
import { registerProvider } from "@softmodeler/properties-panel";

// Add documentation fields to all flow elements
registerProvider({
  id: "documentation-props",
  label: "Documentation",
  targets: [
    "bpmn:Task",
    "bpmn:SubProcess",
    "bpmn:Gateway",
    "bpmn:Event",
  ],
  priority: -10,
  fields: [
    {
      property: "documentation",
      label: "Description",
      type: "textarea",
    },
    {
      property: "category",
      label: "Category",
      type: "select",
      options: [
        { label: "Core Process", value: "core" },
        { label: "Error Handling", value: "error" },
        { label: "Integration", value: "integration" },
      ],
    },
  ],
});
```

### Conditional Field Visibility

```tsx
import { PropertiesPanel } from "@softmodeler/properties-panel";
import { useSelection } from "@softmodeler/modeler-core";

function ConditionalPanel() {
  const { primary } = useSelection();

  const providers = useMemo(() => {
    if (primary?.type === "bpmn:ServiceTask") {
      return [httpTaskProvider, javaClassProvider];
    }
    return [];
  }, [primary]);

  return <PropertiesPanel providers={providers} />;
}
```

::: tip
Built-in providers for Flowable extensions (assignee, listeners, async, etc.) are always active. Custom providers are rendered alongside them.
:::
