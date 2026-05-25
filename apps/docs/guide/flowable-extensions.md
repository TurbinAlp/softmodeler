# Flowable Extensions

SoftModeler provides first-class support for Flowable BPMN extensions. This page documents all supported extension attributes and elements.

## Overview

Flowable extends the BPMN 2.0 standard with additional attributes and elements under the `http://flowable.org/bpmn` namespace. SoftModeler reads, writes, and validates these extensions natively.

## UserTask Extensions

The following Flowable-specific attributes are supported on `<userTask>` elements:

| Attribute | Type | Description |
|-----------|------|-------------|
| `flowable:assignee` | string | User assigned to the task |
| `flowable:candidateUsers` | string | Comma-separated list of candidate users |
| `flowable:candidateGroups` | string | Comma-separated list of candidate groups |
| `flowable:dueDate` | string | Due date expression |
| `flowable:priority` | string | Priority expression |
| `flowable:formKey` | string | Form reference key |
| `flowable:category` | string | Task category |

### Example

```xml
<userTask id="reviewTask" name="Review Application"
          flowable:assignee="${initiator}"
          flowable:candidateGroups="managers,reviewers"
          flowable:dueDate="P3D"
          flowable:priority="50"
          flowable:formKey="review-form" />
```

## ServiceTask Extensions

ServiceTask elements support multiple invocation types:

| Attribute | Type | Description |
|-----------|------|-------------|
| `flowable:class` | string | Fully qualified Java class name |
| `flowable:delegateExpression` | string | Expression resolving to a JavaDelegate |
| `flowable:expression` | string | UEL method expression |
| `flowable:resultVariable` | string | Variable to store the result |
| `flowable:type` | string | Task type (e.g., `http`, `shell`, `dmn`) |

### Example: Java class

```xml
<serviceTask id="sendEmail" name="Send Email"
             flowable:class="com.example.SendEmailDelegate" />
```

### Example: Expression

```xml
<serviceTask id="calculateTotal" name="Calculate Total"
             flowable:expression="${orderService.calculateTotal(orderId)}"
             flowable:resultVariable="totalAmount" />
```

### Example: HTTP task

```xml
<serviceTask id="callApi" name="Call External API"
             flowable:type="http">
  <extensionElements>
    <flowable:field name="requestUrl">
      <flowable:string>https://api.example.com/data</flowable:string>
    </flowable:field>
    <flowable:field name="requestMethod">
      <flowable:string>GET</flowable:string>
    </flowable:field>
  </extensionElements>
</serviceTask>
```

## Execution Listeners

Execution listeners react to events on process elements:

```xml
<serviceTask id="task1" name="My Task">
  <extensionElements>
    <flowable:executionListener event="start"
        class="com.example.TaskStartListener" />
    <flowable:executionListener event="end"
        expression="${auditService.log(execution)}" />
  </extensionElements>
</serviceTask>
```

Supported events: `start`, `end`, `take` (for sequence flows).

## Task Listeners

Task listeners are specific to user tasks:

```xml
<userTask id="approveTask" name="Approve Request">
  <extensionElements>
    <flowable:taskListener event="create"
        class="com.example.TaskAssignmentListener" />
    <flowable:taskListener event="complete"
        expression="${notificationService.notifyComplete(task)}" />
  </extensionElements>
</userTask>
```

Supported events: `create`, `assignment`, `complete`, `delete`, `all`.

## Multi-instance Configuration

Configure parallel or sequential multi-instance execution:

```xml
<userTask id="reviewTask" name="Peer Review">
  <multiInstanceLoopCharacteristics isSequential="false"
      flowable:collection="${reviewers}"
      flowable:elementVariable="reviewer">
    <completionCondition>${nrOfCompletedInstances / nrOfInstances >= 0.5}</completionCondition>
  </multiInstanceLoopCharacteristics>
</userTask>
```

| Attribute | Description |
|-----------|-------------|
| `flowable:collection` | Expression resolving to a collection |
| `flowable:elementVariable` | Variable name for each element |

## Async Configuration

Control asynchronous execution of activities:

```xml
<serviceTask id="longRunning" name="Long Running Task"
             flowable:class="com.example.LongRunningDelegate"
             flowable:async="true"
             flowable:exclusive="false" />
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `flowable:async` | boolean | false | Execute asynchronously |
| `flowable:exclusive` | boolean | true | Exclusive async job |

::: warning
Setting `flowable:exclusive="false"` can lead to optimistic locking exceptions when multiple jobs modify the same process instance concurrently.
:::
