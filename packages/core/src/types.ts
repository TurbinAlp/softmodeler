export type ModelType = "bpmn" | "dmn" | "cmmn";

export interface AppRecord {
  id: string;
  name: string;
  key: string;
  description: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface AppSummary extends AppRecord {
  modelCount: number;
}

export interface ModelRecord {
  id: string;
  appId: string;
  name: string;
  key: string;
  type: ModelType;
  description: string | null;
  xml: string;
  createdAt: number;
  updatedAt: number;
}
