import { get, set, del } from "idb-keyval";
import { createJSONStorage, type StateStorage } from "zustand/middleware";

/**
 * Zustand persistence backed by IndexedDB (via idb-keyval) instead of
 * localStorage, because model entries store full BPMN XML which can exceed
 * localStorage's ~5MB cap. The adapter is isolated here so swapping to a
 * different backend (e.g. localStorage) is a one-line change.
 */
const idbStorage: StateStorage = {
  getItem: async (name) => (await get(name)) ?? null,
  setItem: (name, value) => set(name, value),
  removeItem: (name) => del(name),
};

/** Persist storage for zustand stores. Pass to `persist(..., { storage })`. */
export const persistStorage = createJSONStorage(() => idbStorage);
