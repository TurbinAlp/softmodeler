import { create } from "zustand";
import type { ValidationIssue } from "@softmodeler/validators";
import type { BpmnElement } from "@softmodeler/modeler-core";
import { useAppsStore, type ModelType } from "./apps-store.js";

export interface ToastMessage {
  id: number;
  variant: "info" | "error" | "success";
  title: string;
  description?: string;
}

/** An open model in the editor. `id` equals the model id (a model is open at most once). */
export interface EditorTab {
  id: string;
  modelId: string;
  appId: string;
  type: ModelType;
  name: string;
  xml: string;
  isDirty: boolean;
}

// ── Debounced persistence of model xml back into the apps-store ──
const persistTimers = new Map<string, ReturnType<typeof setTimeout>>();
const PERSIST_DELAY = 600;

function schedulePersist(appId: string, modelId: string, xml: string) {
  const existing = persistTimers.get(modelId);
  if (existing) clearTimeout(existing);
  persistTimers.set(
    modelId,
    setTimeout(() => {
      persistTimers.delete(modelId);
      useAppsStore.getState().updateModelXml(appId, modelId, xml);
    }, PERSIST_DELAY),
  );
}

function flushPersist(appId: string, modelId: string, xml: string) {
  const existing = persistTimers.get(modelId);
  if (existing) {
    clearTimeout(existing);
    persistTimers.delete(modelId);
  }
  useAppsStore.getState().updateModelXml(appId, modelId, xml);
}

const SESSION_RESET: { selectedElement: BpmnElement | null; validationIssues: ValidationIssue[] } = {
  selectedElement: null,
  validationIssues: [],
};

export interface EditorState {
  currentAppId: string;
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
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: number) => void;
  setValidationBlockOpen: (open: boolean) => void;
  setUnsavedModalOpen: (open: boolean) => void;

  openApp: (appId: string) => void;
  openModel: (appId: string, modelId: string) => void;
  closeTab: (tabId: string) => void;
  switchTab: (tabId: string) => void;
  renameTab: (tabId: string, name: string) => void;
}

let toastId = 0;

export const useEditorStore = create<EditorState>((set, get) => ({
  currentAppId: "",
  tabs: [],
  activeTabId: "",
  currentXml: "",
  fileName: "",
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
    set((s) => {
      const active = s.tabs.find((t) => t.id === s.activeTabId);
      if (active) schedulePersist(active.appId, active.modelId, xml);
      return {
        currentXml: xml,
        isDirty: true,
        tabs: s.tabs.map((t) => (t.id === s.activeTabId ? { ...t, xml, isDirty: true } : t)),
      };
    }),

  setFileName: (name: string) =>
    set((s) => ({
      fileName: name,
      tabs: s.tabs.map((t) => (t.id === s.activeTabId ? { ...t, name } : t)),
    })),

  setSelectedElement: (el) => set({ selectedElement: el }),
  setValidationIssues: (issues) => set({ validationIssues: issues }),
  toggleXmlViewer: () => set((s) => ({ showXmlViewer: !s.showXmlViewer })),
  toggleValidationPanel: () => set((s) => ({ showValidationPanel: !s.showValidationPanel })),
  togglePropertiesPanel: () => set((s) => ({ showPropertiesPanel: !s.showPropertiesPanel })),
  bumpPropertyRevision: () => set((s) => ({ propertyRevision: s.propertyRevision + 1 })),

  markClean: () =>
    set((s) => ({
      isDirty: false,
      tabs: s.tabs.map((t) => (t.id === s.activeTabId ? { ...t, isDirty: false } : t)),
    })),

  addToast: (toast) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 5000);
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setValidationBlockOpen: (open) => set({ validationBlockOpen: open }),
  setUnsavedModalOpen: (open) => set({ unsavedModalOpen: open }),

  openApp: (appId: string) =>
    set({
      currentAppId: appId,
      tabs: [],
      activeTabId: "",
      currentXml: "",
      fileName: "",
      isDirty: false,
      ...SESSION_RESET,
    }),

  openModel: (appId: string, modelId: string) => {
    const s = get();
    if (s.tabs.some((t) => t.id === modelId)) {
      get().switchTab(modelId);
      return;
    }
    const model = useAppsStore.getState().getModel(appId, modelId);
    if (!model) return;
    const tab: EditorTab = {
      id: model.id,
      modelId: model.id,
      appId,
      type: model.type,
      name: model.name,
      xml: model.xml,
      isDirty: false,
    };
    const updatedTabs = s.tabs.map((t) => (t.id === s.activeTabId ? { ...t, xml: s.currentXml } : t));
    set({
      tabs: [...updatedTabs, tab],
      activeTabId: tab.id,
      currentXml: tab.xml,
      fileName: tab.name,
      isDirty: false,
      ...SESSION_RESET,
    });
  },

  closeTab: (tabId: string) => {
    const s = get();
    const closing = s.tabs.find((t) => t.id === tabId);
    if (closing) flushPersist(closing.appId, closing.modelId, closing.xml);
    const idx = s.tabs.findIndex((t) => t.id === tabId);
    const newTabs = s.tabs.filter((t) => t.id !== tabId);
    if (s.activeTabId === tabId) {
      const next = newTabs[Math.min(idx, newTabs.length - 1)];
      set({
        tabs: newTabs,
        activeTabId: next?.id ?? "",
        currentXml: next?.xml ?? "",
        fileName: next?.name ?? "",
        isDirty: next?.isDirty ?? false,
        ...SESSION_RESET,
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
    const updatedTabs = s.tabs.map((t) => (t.id === s.activeTabId ? { ...t, xml: s.currentXml } : t));
    set({
      tabs: updatedTabs,
      activeTabId: tabId,
      currentXml: target.xml,
      fileName: target.name,
      isDirty: target.isDirty,
      ...SESSION_RESET,
    });
  },

  renameTab: (tabId: string, name: string) =>
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === tabId ? { ...t, name } : t)),
      ...(s.activeTabId === tabId ? { fileName: name } : {}),
    })),
}));
