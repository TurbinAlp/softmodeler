import { create } from "zustand";
import { persist } from "zustand/middleware";
import { persistStorage } from "../lib/storage.js";
import { buildProcessXml } from "../lib/default-xml.js";

export type ModelType = "bpmn" | "dmn" | "cmmn";

export interface ModelEntry {
  id: string;
  name: string;
  key: string;
  type: ModelType;
  description?: string;
  /** BPMN XML for `bpmn` models; empty for dmn/cmmn until their editors land. */
  xml: string;
  createdAt: number;
  updatedAt: number;
}

export interface AppDefinition {
  id: string;
  name: string;
  key: string;
  description?: string;
  models: ModelEntry[];
  createdAt: number;
  updatedAt: number;
}

export interface AppsState {
  apps: AppDefinition[];
  /** True once persisted state has hydrated from IndexedDB. */
  _hydrated: boolean;

  createApp: (input: { name: string; key: string; description?: string }) => string;
  deleteApp: (appId: string) => void;
  renameApp: (appId: string, name: string) => void;

  addModel: (
    appId: string,
    input: {
      name: string;
      key: string;
      type: ModelType;
      description?: string;
      xml?: string;
    },
  ) => string;
  updateModelXml: (appId: string, modelId: string, xml: string) => void;
  renameModel: (appId: string, modelId: string, name: string) => void;
  deleteModel: (appId: string, modelId: string) => void;

  getApp: (appId: string) => AppDefinition | undefined;
  getModel: (appId: string, modelId: string) => ModelEntry | undefined;
}

const uid = (prefix: string): string =>
  `${prefix}-${crypto.randomUUID()}`;

/** Map updateable models of one app, bumping the app's updatedAt. */
function patchApp(
  apps: AppDefinition[],
  appId: string,
  patch: (app: AppDefinition) => AppDefinition,
): AppDefinition[] {
  return apps.map((a) => (a.id === appId ? { ...patch(a), updatedAt: Date.now() } : a));
}

export const useAppsStore = create<AppsState>()(
  persist(
    (set, get) => ({
      apps: [],
      _hydrated: false,

      createApp: ({ name, key, description }) => {
        const now = Date.now();
        const app: AppDefinition = {
          id: uid("app"),
          name,
          key,
          description,
          models: [],
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ apps: [...s.apps, app] }));
        return app.id;
      },

      deleteApp: (appId) =>
        set((s) => ({ apps: s.apps.filter((a) => a.id !== appId) })),

      renameApp: (appId, name) =>
        set((s) => ({ apps: patchApp(s.apps, appId, (a) => ({ ...a, name })) })),

      addModel: (appId, { name, key, type, description, xml }) => {
        const now = Date.now();
        const model: ModelEntry = {
          id: uid("model"),
          name,
          key,
          type,
          description,
          xml: xml ?? (type === "bpmn" ? buildProcessXml({ name, key, description }) : ""),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          apps: patchApp(s.apps, appId, (a) => ({ ...a, models: [...a.models, model] })),
        }));
        return model.id;
      },

      updateModelXml: (appId, modelId, xml) =>
        set((s) => ({
          apps: patchApp(s.apps, appId, (a) => ({
            ...a,
            models: a.models.map((m) =>
              m.id === modelId ? { ...m, xml, updatedAt: Date.now() } : m,
            ),
          })),
        })),

      renameModel: (appId, modelId, name) =>
        set((s) => ({
          apps: patchApp(s.apps, appId, (a) => ({
            ...a,
            models: a.models.map((m) =>
              m.id === modelId ? { ...m, name, updatedAt: Date.now() } : m,
            ),
          })),
        })),

      deleteModel: (appId, modelId) =>
        set((s) => ({
          apps: patchApp(s.apps, appId, (a) => ({
            ...a,
            models: a.models.filter((m) => m.id !== modelId),
          })),
        })),

      getApp: (appId) => get().apps.find((a) => a.id === appId),
      getModel: (appId, modelId) =>
        get()
          .apps.find((a) => a.id === appId)
          ?.models.find((m) => m.id === modelId),
    }),
    {
      name: "softmodeler-apps",
      storage: persistStorage,
      partialize: (s) => ({ apps: s.apps }),
      // Use setState (not direct mutation) so subscribers re-render once the
      // async IndexedDB hydration finishes. Fires even when nothing was stored.
      onRehydrateStorage: () => () => {
        useAppsStore.setState({ _hydrated: true });
      },
    },
  ),
);
