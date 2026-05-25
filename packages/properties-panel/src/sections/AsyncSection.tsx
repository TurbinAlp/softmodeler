import * as React from "react";
import { Switch } from "@softmodeler/ui-kit";
import type { ValidationIssue } from "@softmodeler/validators";

export interface AsyncSectionProps {
  element: any;
  onChange: (changes: Record<string, any>) => void;
  validationIssues?: ValidationIssue[];
}

export const AsyncSection: React.FC<AsyncSectionProps> = ({
  element,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="text-body font-medium text-sm-gray-700">
          Async Before
        </label>
        <Switch
          checked={element.asyncBefore ?? false}
          onCheckedChange={(checked) =>
            onChange({ asyncBefore: checked === true })
          }
        />
      </div>
      <div className="flex items-center justify-between">
        <label className="text-body font-medium text-sm-gray-700">
          Async After
        </label>
        <Switch
          checked={element.asyncAfter ?? false}
          onCheckedChange={(checked) =>
            onChange({ asyncAfter: checked === true })
          }
        />
      </div>
      <div className="flex items-center justify-between">
        <label className="text-body font-medium text-sm-gray-700">
          Exclusive
        </label>
        <Switch
          checked={element.exclusive ?? true}
          onCheckedChange={(checked) =>
            onChange({ exclusive: checked === true })
          }
        />
      </div>
    </div>
  );
};
