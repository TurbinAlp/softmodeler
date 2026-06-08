import { createContext } from "react";

/**
 * Shares the bpmn-js canvas host element from MultiTabCanvas down to Layout,
 * so the canvas can be mounted inside the center column (between the palette
 * and the properties panel) instead of full-bleed behind the UI overlay.
 * This keeps diagram content from being occluded by the floating panels.
 */
export const CanvasHostContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null);
