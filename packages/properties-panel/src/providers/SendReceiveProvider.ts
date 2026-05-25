import type { PropertyProvider } from "../types.js";
import { MessageTaskSection } from "../sections/MessageTaskSection.js";

export const sendTaskProvider: PropertyProvider = {
  type: "bpmn:SendTask",
  sections: [
    {
      id: "message",
      label: "Message",
      component: MessageTaskSection,
    },
  ],
};

export const receiveTaskProvider: PropertyProvider = {
  type: "bpmn:ReceiveTask",
  sections: [
    {
      id: "message",
      label: "Message",
      component: MessageTaskSection,
    },
  ],
};
