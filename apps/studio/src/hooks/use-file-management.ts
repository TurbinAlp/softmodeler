import { useCallback } from "react";
import { useModeler } from "@softmodeler/modeler-core";
import { useEditorStore } from "../store/editor-store.js";
import { useAppsStore } from "../store/apps-store.js";
import { downloadFile, downloadBlob, svgToPng, patchCollapsedSubProcesses } from "../lib/export-utils.js";

function stripBpmnExtension(name: string): string {
  return name.replace(/\.(bpmn20\.xml|bpmn|xml)$/i, "");
}
function toBpmnFileName(baseName: string): string {
  return `${stripBpmnExtension(baseName)}.bpmn20.xml`;
}
function slug(name: string): string {
  return (
    name.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_-]/g, "").replace(/^([^a-z_])/, "_$1") ||
    "process"
  );
}
function hasBlockingErrors(): boolean {
  return useEditorStore.getState().validationIssues.some((i) => i.severity === "error");
}

export function useFileManagement() {
  const modeler = useModeler();
  const { fileName, currentXml } = useEditorStore();
  const currentAppId = useEditorStore((s) => s.currentAppId);
  const openModel = useEditorStore((s) => s.openModel);
  const addModel = useAppsStore((s) => s.addModel);

  const handleNew = useCallback(() => {
    if (!currentAppId) return;
    const id = addModel(currentAppId, { name: "Untitled", key: `process_${Date.now().toString(36)}`, type: "bpmn" });
    openModel(currentAppId, id);
  }, [currentAppId, addModel, openModel]);

  const handleOpen = useCallback(() => {
    if (!currentAppId) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".bpmn,.bpmn20.xml,.xml";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const xml = ev.target?.result as string;
        if (!xml) return;
        const name = stripBpmnExtension(file.name);
        const id = addModel(currentAppId, { name, key: slug(name), type: "bpmn", xml });
        openModel(currentAppId, id);
      };
      reader.readAsText(file);
    };
    input.click();
  }, [currentAppId, addModel, openModel]);

  const handleSave = useCallback(() => {
    if (hasBlockingErrors()) {
      useEditorStore.getState().setValidationBlockOpen(true);
      return;
    }
    downloadFile(patchCollapsedSubProcesses(currentXml), toBpmnFileName(fileName), "application/xml");
  }, [currentXml, fileName]);

  const handleExportBpmn = handleSave;

  const handleExportSvg = useCallback(async () => {
    if (!modeler) return;
    if (hasBlockingErrors()) {
      useEditorStore.getState().setValidationBlockOpen(true);
      return;
    }
    try {
      const { svg } = (await modeler.saveSVG()) as { svg: string };
      downloadFile(svg, `${stripBpmnExtension(fileName)}.svg`, "image/svg+xml");
    } catch (err) {
      console.error("Failed to export SVG:", err);
    }
  }, [modeler, fileName]);

  const handleExportPng = useCallback(async () => {
    if (!modeler) return;
    if (hasBlockingErrors()) {
      useEditorStore.getState().setValidationBlockOpen(true);
      return;
    }
    try {
      const { svg } = (await modeler.saveSVG()) as { svg: string };
      downloadBlob(await svgToPng(svg), `${stripBpmnExtension(fileName)}.png`);
    } catch (err) {
      console.error("Failed to export PNG:", err);
    }
  }, [modeler, fileName]);

  return { handleNew, handleOpen, handleSave, handleExportBpmn, handleExportSvg, handleExportPng };
}
