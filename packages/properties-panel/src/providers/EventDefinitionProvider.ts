import type { PropertyProvider } from "../types.js";
import { EventDefinitionSection } from "../sections/EventDefinitionSection.js";

const eventTypes = [
  "bpmn:StartEvent",
  "bpmn:EndEvent",
  "bpmn:IntermediateCatchEvent",
  "bpmn:IntermediateThrowEvent",
  "bpmn:BoundaryEvent",
];

export const eventDefinitionProviders: PropertyProvider[] = eventTypes.map(
  (type) => ({
    type,
    sections: [
      {
        id: "eventDefinition",
        label: "Event Definition",
        component: EventDefinitionSection,
        isVisible: (el: any) => {
          const bo = el.businessObject ?? el;
          const defs: any[] = bo.eventDefinitions ?? el.eventDefinitions ?? [];
          return defs.length > 0;
        },
        getSummary: (el: any) => {
          const bo = el.businessObject ?? el;
          const defs: any[] = bo.eventDefinitions ?? [];
          if (defs.length === 0) return [{ label: "Event Definition", value: "None" }];
          const def = defs[0];
          const defType: string = def.$type ?? "";
          const items: Array<{ label: string; value: string }> = [
            { label: "Type", value: defType.replace("bpmn:", "") },
          ];
          if (defType === "bpmn:TimerEventDefinition") {
            const timerType = def.timeCycle
              ? "Cycle"
              : def.timeDate
              ? "Date"
              : def.timeDuration
              ? "Duration"
              : "";
            const timerValue =
              def.timeCycle?.body ??
              def.timeDate?.body ??
              def.timeDuration?.body ??
              "";
            items.push({ label: "Timer Type", value: timerType });
            items.push({ label: "Timer Value", value: timerValue });
          } else if (defType === "bpmn:MessageEventDefinition") {
            items.push({ label: "Message", value: def.messageRef?.name ?? "" });
          } else if (defType === "bpmn:SignalEventDefinition") {
            items.push({ label: "Signal", value: def.signalRef?.name ?? "" });
          } else if (defType === "bpmn:ErrorEventDefinition") {
            items.push({ label: "Error Code", value: def.errorRef?.errorCode ?? "" });
          } else if (defType === "bpmn:EscalationEventDefinition") {
            items.push({ label: "Escalation Code", value: def.escalationRef?.escalationCode ?? "" });
          } else if (defType === "bpmn:ConditionalEventDefinition") {
            items.push({ label: "Condition", value: def.condition?.body ?? "" });
          }
          return items;
        },
        helpText:
          "Event definitions specify the trigger or result of an event. Timers, messages, signals, errors, escalations, and conditions each configure how the event fires or is caught within the process.",
      },
    ],
  })
);
