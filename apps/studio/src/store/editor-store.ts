import { create } from "zustand";
import type { ValidationIssue } from "@softmodeler/validators";
import { DEFAULT_XML } from "../lib/default-xml.js";

export interface ToastMessage {
  id: number;
  variant: "info" | "error" | "success";
  title: string;
  description?: string;
}

export interface EditorState {
  currentXml: string;
  fileName: string;
  isDirty: boolean;
  validationIssues: ValidationIssue[];
  selectedElement: any | null;
  showXmlViewer: boolean;
  showValidationPanel: boolean;
  showPropertiesPanel: boolean;
  toasts: ToastMessage[];
  /** Bumped on every element property change to force re-render of properties panel */
  propertyRevision: number;

  setCurrentXml: (xml: string) => void;
  setFileName: (name: string) => void;
  setSelectedElement: (el: any | null) => void;
  setValidationIssues: (issues: ValidationIssue[]) => void;
  toggleXmlViewer: () => void;
  toggleValidationPanel: () => void;
  togglePropertiesPanel: () => void;
  bumpPropertyRevision: () => void;
  markClean: () => void;
  resetToDefault: () => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: number) => void;
}

let toastId = 0;

export const useEditorStore = create<EditorState>((set) => ({
  currentXml: DEFAULT_XML,
  fileName: "untitled.bpmn",
  isDirty: false,
  validationIssues: [],
  selectedElement: null,
  showXmlViewer: false,
  showValidationPanel: false,
  showPropertiesPanel: true,
  toasts: [],
  propertyRevision: 0,

  setCurrentXml: (xml: string) =>
    set({ currentXml: xml, isDirty: true }),

  setFileName: (name: string) =>
    set({ fileName: name }),

  setSelectedElement: (el: any | null) =>
    set({ selectedElement: el }),

  setValidationIssues: (issues: ValidationIssue[]) =>
    set({ validationIssues: issues }),

  toggleXmlViewer: () =>
    set((s) => ({ showXmlViewer: !s.showXmlViewer })),

  toggleValidationPanel: () =>
    set((s) => ({ showValidationPanel: !s.showValidationPanel })),

  togglePropertiesPanel: () =>
    set((s) => ({ showPropertiesPanel: !s.showPropertiesPanel })),

  bumpPropertyRevision: () =>
    set((s) => ({ propertyRevision: s.propertyRevision + 1 })),

  markClean: () =>
    set({ isDirty: false }),

  resetToDefault: () =>
    set({
      currentXml: DEFAULT_XML,
      fileName: "untitled.bpmn",
      isDirty: false,
      validationIssues: [],
      selectedElement: null,
    }),

  addToast: (toast) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 5000);
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
