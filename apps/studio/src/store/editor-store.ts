import { create } from "zustand";
import type { ValidationIssue } from "@softmodeler/validators";
import { DEFAULT_XML } from "../lib/default-xml.js";

export interface EditorState {
  currentXml: string;
  fileName: string;
  isDirty: boolean;
  validationIssues: ValidationIssue[];
  selectedElement: any | null;
  showXmlViewer: boolean;
  showValidationPanel: boolean;
  showPropertiesPanel: boolean;

  setCurrentXml: (xml: string) => void;
  setFileName: (name: string) => void;
  setSelectedElement: (el: any | null) => void;
  setValidationIssues: (issues: ValidationIssue[]) => void;
  toggleXmlViewer: () => void;
  toggleValidationPanel: () => void;
  togglePropertiesPanel: () => void;
  markClean: () => void;
  resetToDefault: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  currentXml: DEFAULT_XML,
  fileName: "untitled.bpmn",
  isDirty: false,
  validationIssues: [],
  selectedElement: null,
  showXmlViewer: false,
  showValidationPanel: false,
  showPropertiesPanel: true,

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
}));
