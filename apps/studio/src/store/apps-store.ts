import { create } from "zustand";
import { api, type AppSummary, type AppDetail, type ModelRecord, type ModelWithApp, type ModelType } from "../lib/api.js";

export type { ModelType, ModelRecord, AppSummary } from "../lib/api.js";

interface AppsState {
  apps: AppSummary[];
  appsLoaded: boolean;
  allModels: ModelWithApp[];
  current: AppDetail | null;
  loading: boolean;
  error: string | null;

  loadApps: () => Promise<void>;
  loadAllModels: () => Promise<void>;
  loadApp: (appId: string) => Promise<void>;
  createApp: (input: { name: string; key: string; description?: string }) => Promise<string>;
  deleteApp: (appId: string) => Promise<void>;
  addModel: (
    appId: string,
    input: { name: string; key: string; type: ModelType; description?: string; xml?: string },
  ) => Promise<ModelRecord>;
  renameModel: (modelId: string, name: string) => Promise<void>;
  deleteModel: (appId: string, modelId: string) => Promise<void>;
}

export const useAppsStore = create<AppsState>((set, get) => ({
  apps: [],
  appsLoaded: false,
  allModels: [],
  current: null,
  loading: false,
  error: null,

  loadApps: async () => {
    set({ loading: true, error: null });
    try {
      set({ apps: await api.listApps(), appsLoaded: true });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    } finally {
      set({ loading: false });
    }
  },

  loadAllModels: async () => {
    try {
      set({ allModels: await api.listAllModels() });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    }
  },

  loadApp: async (appId) => {
    set({ loading: true, error: null });
    try {
      set({ current: await api.getApp(appId) });
    } catch (e) {
      set({ current: null, error: e instanceof Error ? e.message : String(e) });
    } finally {
      set({ loading: false });
    }
  },

  createApp: async (input) => {
    const app = await api.createApp(input);
    await get().loadApps();
    return app.id;
  },

  deleteApp: async (appId) => {
    await api.deleteApp(appId);
    set((s) => ({ apps: s.apps.filter((a) => a.id !== appId) }));
  },

  addModel: async (appId, input) => {
    const model = await api.createModel(appId, input);
    // refresh the open app detail if it's the one we added to
    if (get().current?.id === appId) await get().loadApp(appId);
    return model;
  },

  renameModel: async (modelId, name) => {
    await api.renameModel(modelId, name);
    set((s) =>
      s.current
        ? { current: { ...s.current, models: s.current.models.map((m) => (m.id === modelId ? { ...m, name } : m)) } }
        : {},
    );
  },

  deleteModel: async (appId, modelId) => {
    await api.deleteModel(modelId);
    set((s) =>
      s.current?.id === appId
        ? { current: { ...s.current, models: s.current.models.filter((m) => m.id !== modelId) } }
        : {},
    );
  },
}));
