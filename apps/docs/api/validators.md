# Validators

The `@softmodeler/validators` package provides BPMN validation with built-in rules for Flowable compatibility.

## validate()

Validates a BPMN definitions object and returns a list of issues.

```tsx
import { validate } from "@softmodeler/validators";

const issues = validate(definitions);

issues.forEach((issue) => {
  console.log(`[${issue.severity}] ${issue.message} (${issue.elementId})`);
});
```

### Signature

```ts
function validate(
  definitions: BpmnDefinitions,
  options?: ValidateOptions
): ValidationIssue[];
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `definitions` | `BpmnDefinitions` | Parsed BPMN definitions object from the modeler |
| `options` | `ValidateOptions` | Optional configuration |

### ValidateOptions

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `rules` | `string[]` | all rules | Subset of rule IDs to run |
| `severity` | `Severity` | all | Minimum severity to report |

## ValidationIssue

Each validation result is a `ValidationIssue` object.

```ts
interface ValidationIssue {
  /** Unique rule identifier */
  ruleId: string;
  /** Severity level */
  severity: "error" | "warning" | "info";
  /** Human-readable description */
  message: string;
  /** ID of the affected BPMN element */
  elementId: string;
  /** BPMN element type (e.g., "bpmn:UserTask") */
  elementType: string;
}
```

## Built-in Rules

| Rule ID | Severity | Description |
|---------|----------|-------------|
| `no-empty-name` | warning | Elements should have a name |
| `no-duplicate-id` | error | Element IDs must be unique |
| `start-event-required` | error | Process must contain a start event |
| `end-event-required` | warning | Process should contain an end event |
| `service-task-implementation` | error | ServiceTask must specify class, expression, or delegateExpression |
| `user-task-assignment` | warning | UserTask should have an assignee or candidate group |
| `sequence-flow-condition` | warning | Exclusive gateway outgoing flows should have conditions |
| `flowable-expression-syntax` | error | Flowable expressions must use valid UEL syntax |
| `async-exclusive-conflict` | warning | Async non-exclusive tasks may cause locking issues |
| `multi-instance-collection` | error | Multi-instance must specify a collection |

## Custom Validators

You can create custom validation rules by implementing the `ValidationRule` interface.

```ts
import { ValidationRule, ValidationIssue } from "@softmodeler/validators";

const noScriptTaskRule: ValidationRule = {
  id: "no-script-task",
  severity: "error",
  check(element): ValidationIssue | null {
    if (element.$type === "bpmn:ScriptTask") {
      return {
        ruleId: "no-script-task",
        severity: "error",
        message: "ScriptTask is not allowed. Use a ServiceTask instead.",
        elementId: element.id,
        elementType: element.$type,
      };
    }
    return null;
  },
};
```

### Registering Custom Rules

```ts
import { validate, registerRule } from "@softmodeler/validators";

registerRule(noScriptTaskRule);

// Custom rules are included automatically in subsequent validate() calls
const issues = validate(definitions);
```

### Using with the Modeler

```tsx
import { useModeler } from "@softmodeler/modeler-core";
import { validate } from "@softmodeler/validators";

function ValidationPanel() {
  const modeler = useModeler();
  const [issues, setIssues] = useState<ValidationIssue[]>([]);

  const handleValidate = () => {
    const definitions = modeler.getDefinitions();
    setIssues(validate(definitions));
  };

  return (
    <div>
      <button onClick={handleValidate}>Validate</button>
      <ul>
        {issues.map((issue, i) => (
          <li key={i} className={issue.severity}>
            {issue.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
```
