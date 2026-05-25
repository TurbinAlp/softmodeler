import type { PropertyProvider } from "../types.js";
import { LaneSection } from "../sections/LaneSection.js";

export const laneProvider: PropertyProvider = {
  type: "bpmn:Lane",
  sections: [
    {
      id: "lane",
      label: "Lane",
      component: LaneSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const count = bo.flowNodeRefs?.length ?? 0;
        return [
          { label: "Elements", value: count > 0 ? `${count} element${count !== 1 ? "s" : ""}` : "None" },
        ];
      },
      helpText:
        "A lane is a sub-partition of a pool used to organize activities. It typically represents a role, department, or system responsible for the elements within it.",
    },
  ],
};
