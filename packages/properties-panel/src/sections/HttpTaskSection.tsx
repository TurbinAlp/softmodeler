import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@softmodeler/ui-kit";
import { PropertyInput, PropertyTextarea } from "../components/PropertyInput.js";
import type { ValidationIssue } from "@softmodeler/validators";

export interface HttpTaskSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

function getField(element: any, name: string): string {
  // Flowable HTTP task stores config in field injections
  const fields = element.extensionElements?.values?.filter(
    (ext: any) => ext.$type === "flowable:Field"
  ) ?? [];
  const field = fields.find((f: any) => f.name === name);
  return field?.stringValue ?? field?.expression ?? field?.string ?? "";
}

export const HttpTaskSection: React.FC<HttpTaskSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <label className="text-body font-medium text-sm-gray-700">
          HTTP Method
        </label>
        <Select
          value={getField(element, "requestMethod") || "GET"}
          onValueChange={(value) =>
            onChange({ "__flowableField.requestMethod": value })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="GET">GET</SelectItem>
            <SelectItem value="POST">POST</SelectItem>
            <SelectItem value="PUT">PUT</SelectItem>
            <SelectItem value="DELETE">DELETE</SelectItem>
            <SelectItem value="PATCH">PATCH</SelectItem>
            <SelectItem value="HEAD">HEAD</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <PropertyInput
        label="Request URL"
        value={getField(element, "requestUrl")}
        placeholder="e.g. https://api.example.com/orders"
        onCommit={(v) =>
          onChange({ "__flowableField.requestUrl": v })
        }
      />
      <PropertyTextarea
        label="Request Headers"
        value={getField(element, "requestHeaders")}
        placeholder='e.g. Content-Type: application/json'
        rows={3}
        onCommit={(v) =>
          onChange({ "__flowableField.requestHeaders": v })
        }
      />
      <PropertyTextarea
        label="Request Body"
        value={getField(element, "requestBody")}
        placeholder='e.g. {"orderId": "${orderId}"}'
        rows={4}
        className="font-mono text-micro"
        onCommit={(v) =>
          onChange({ "__flowableField.requestBody": v })
        }
      />
      <PropertyInput
        label="Response Variable"
        value={getField(element, "responseVariableName")}
        placeholder="e.g. httpResponse"
        onCommit={(v) =>
          onChange({ "__flowableField.responseVariableName": v })
        }
      />
      <PropertyInput
        label="Result Variable (Status Code)"
        value={getField(element, "resultVariableName")}
        placeholder="e.g. httpStatus"
        onCommit={(v) =>
          onChange({ "__flowableField.resultVariableName": v })
        }
      />
      <PropertyInput
        label="Connection Timeout (ms)"
        type="number"
        value={getField(element, "requestTimeout")}
        placeholder="e.g. 5000"
        onCommit={(v) =>
          onChange({ "__flowableField.requestTimeout": v })
        }
      />
      <PropertyInput
        label="Handle Status Codes"
        value={getField(element, "handleStatusCodes")}
        placeholder="e.g. 4XX, 5XX"
        onCommit={(v) =>
          onChange({ "__flowableField.handleStatusCodes": v })
        }
      />
    </div>
  );
};
