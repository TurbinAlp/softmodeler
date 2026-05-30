import { create } from "zustand";
import type { ValidationIssue } from "@softmodeler/validators";
import type { BpmnElement } from "@softmodeler/modeler-core";
import { DEFAULT_XML } from "../lib/default-xml.js";

export interface ToastMessage {
  id: number;
  variant: "info" | "error" | "success";
  title: string;
  description?: string;
}

export interface EditorTab {
  id: string;
  name: string;
  xml: string;
  isDirty: boolean;
}

let nextTabNum = 1;

function createTab(name?: string, xml?: string): EditorTab {
  const num = nextTabNum++;
  return {
    id: `tab-${Date.now()}-${num}`,
    name: name ?? `untitled-${num}`,
    xml: xml ?? DEFAULT_XML,
    isDirty: false,
  };
}

export interface EditorState {
  tabs: EditorTab[];
  activeTabId: string;
  currentXml: string;
  fileName: string;
  isDirty: boolean;
  validationIssues: ValidationIssue[];
  selectedElement: BpmnElement | null;
  showXmlViewer: boolean;
  showValidationPanel: boolean;
  showPropertiesPanel: boolean;
  toasts: ToastMessage[];
  propertyRevision: number;
  validationBlockOpen: boolean;
  unsavedModalOpen: boolean;

  setCurrentXml: (xml: string) => void;
  setFileName: (name: string) => void;
  setSelectedElement: (el: BpmnElement | null) => void;
  setValidationIssues: (issues: ValidationIssue[]) => void;
  toggleXmlViewer: () => void;
  toggleValidationPanel: () => void;
  togglePropertiesPanel: () => void;
  bumpPropertyRevision: () => void;
  markClean: () => void;
  resetToDefault: () => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: number) => void;
  setValidationBlockOpen: (open: boolean) => void;
  setUnsavedModalOpen: (open: boolean) => void;

  // Tab actions
  addTab: (name?: string, xml?: string) => void;
  closeTab: (tabId: string) => void;
  switchTab: (tabId: string) => void;
  renameTab: (tabId: string, name: string) => void;
}

let toastId = 0;

const initialTab = createTab("untitled");

export const useEditorStore = create<EditorState>((set, get) => ({
  tabs: [initialTab],
  activeTabId: initialTab.id,
  currentXml: DEFAULT_XML,
  fileName: "untitled",
  isDirty: false,
  validationIssues: [],
  selectedElement: null,
  showXmlViewer: false,
  showValidationPanel: false,
  showPropertiesPanel: true,
  toasts: [],
  propertyRevision: 0,
  validationBlockOpen: false,
  unsavedModalOpen: false,

  setCurrentXml: (xml: string) =>
    set((s) => ({
      currentXml: xml,
      isDirty: true,
      tabs: s.tabs.map((t) =>
        t.id === s.activeTabId ? { ...t, xml, isDirty: true } : t
      ),
    })),

  setFileName: (name: string) =>
    set((s) => ({
      fileName: name,
      tabs: s.tabs.map((t) =>
        t.id === s.activeTabId ? { ...t, name } : t
      ),
    })),

  setSelectedElement: (el: BpmnElement | null) =>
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
    set((s) => ({
      isDirty: false,
      tabs: s.tabs.map((t) =>
        t.id === s.activeTabId ? { ...t, isDirty: false } : t
      ),
    })),

  resetToDefault: () =>
    set({
      currentXml: DEFAULT_XML,
      fileName: "untitled",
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

  setValidationBlockOpen: (open) => set({ validationBlockOpen: open }),
  setUnsavedModalOpen: (open) => set({ unsavedModalOpen: open }),

  addTab: (name?: string, xml?: string) => {
    const tab = createTab(name, xml);
    const s = get();
    // Save current tab's XML before switching
    const updatedTabs = s.tabs.map((t) =>
      t.id === s.activeTabId ? { ...t, xml: s.currentXml } : t
    );
    set({
      tabs: [...updatedTabs, tab],
      activeTabId: tab.id,
      currentXml: tab.xml,
      fileName: tab.name,
      isDirty: false,
      selectedElement: null,
      validationIssues: [],
    });
  },

  closeTab: (tabId: string) => {
    const s = get();
    if (s.tabs.length <= 1) return; // Don't close last tab
    const idx = s.tabs.findIndex((t) => t.id === tabId);
    const newTabs = s.tabs.filter((t) => t.id !== tabId);
    if (s.activeTabId === tabId) {
      // Switch to adjacent tab
      const newIdx = Math.min(idx, newTabs.length - 1);
      const newActive = newTabs[newIdx]!;
      set({
        tabs: newTabs,
        activeTabId: newActive.id,
        currentXml: newActive.xml,
        fileName: newActive.name,
        isDirty: newActive.isDirty,
        selectedElement: null,
        validationIssues: [],
      });
    } else {
      set({ tabs: newTabs });
    }
  },

  switchTab: (tabId: string) => {
    const s = get();
    if (tabId === s.activeTabId) return;
    const target = s.tabs.find((t) => t.id === tabId);
    if (!target) return;
    // Save current tab's XML before switching
    const updatedTabs = s.tabs.map((t) =>
      t.id === s.activeTabId ? { ...t, xml: s.currentXml } : t
    );
    set({
      tabs: updatedTabs,
      activeTabId: tabId,
      currentXml: target.xml,
      fileName: target.name,
      isDirty: target.isDirty,
      selectedElement: null,
      validationIssues: [],
    });
  },

  renameTab: (tabId: string, name: string) => {
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === tabId ? { ...t, name } : t)),
      ...(s.activeTabId === tabId ? { fileName: name } : {}),
    }));
  },
}));
