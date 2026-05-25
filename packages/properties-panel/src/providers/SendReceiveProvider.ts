import type { PropertyProvider } from "../types.js";
import { MessageTaskSection } from "../sections/MessageTaskSection.js";

export const sendTaskProvider: PropertyProvider = {
  type: "bpmn:SendTask",
  sections: [
    {
      id: "message",
      label: "Message",
      component: MessageTaskSection,
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const messageRef = bo.messageRef?.name ?? "";
        return [{ label: "Message", value: messageRef }];
      },
      helpText:
        "Associates this task with a message definition. The message name is used to correlate the task with incoming or outgoing messages in the process.",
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
      getSummary: (el: any) => {
        const bo = el.businessObject ?? el;
        const messageRef = bo.messageRef?.name ?? "";
        return [{ label: "Message", value: messageRef }];
      },
      helpText:
        "Associates this task with a message definition. The message name is used to correlate the task with incoming or outgoing messages in the process.",
    },
  ],
};
