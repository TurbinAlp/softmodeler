import { useCallback, useRef } from "react";
import { useModeler } from "@softmodeler/modeler-core";
import { useEditorStore } from "../store/editor-store.js";
import { DEFAULT_XML } from "../lib/default-xml.js";
import { downloadFile, downloadBlob, svgToPng, patchCollapsedSubProcesses } from "../lib/export-utils.js";

/** Strip known BPMN/XML extensions from a filename for display */
function stripBpmnExtension(name: string): string {
  return name.replace(/\.(bpmn20\.xml|bpmn|xml)$/i, "");
}

/** Append .bpmn20.xml to a base name for export */
function toBpmnFileName(baseName: string): string {
  return `${stripBpmnExtension(baseName)}.bpmn20.xml`;
}

/** Returns true if there are validation errors that should block save/export */
function hasBlockingErrors(): boolean {
  const { validationIssues } = useEditorStore.getState();
  return validationIssues.some((i) => i.severity === "error");
}

export function useFileManagement() {
  const modeler = useModeler();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { fileName, currentXml, setCurrentXml, setFileName, markClean, resetToDefault } =
    useEditorStore();

  const handleNew = useCallback(() => {
    if (!modeler) return;
    void (modeler.importXML(DEFAULT_XML) as Promise<unknown>).then(() => {
      resetToDefault();
    });
  }, [modeler, resetToDefault]);

  const handleOpen = useCallback(() => {
    // Create a hidden file input and click it
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".bpmn,.bpmn20.xml,.xml";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const xml = ev.target?.result as string;
        if (!modeler || !xml) return;
        void (modeler.importXML(xml) as Promise<unknown>).then(() => {
          setCurrentXml(xml);
          setFileName(stripBpmnExtension(file.name));
          markClean();
        });
      };
      reader.readAsText(file);
    };
    input.click();
  }, [modeler, setCurrentXml, setFileName, markClean]);

  const handleSave = useCallback(() => {
    if (hasBlockingErrors()) {
      useEditorStore.getState().setValidationBlockOpen(true);
      return;
    }
    downloadFile(patchCollapsedSubProcesses(currentXml), toBpmnFileName(fileName), "application/xml");
    markClean();
  }, [currentXml, fileName, markClean]);

  const handleExportBpmn = useCallback(() => {
    if (hasBlockingErrors()) {
      useEditorStore.getState().setValidationBlockOpen(true);
      return;
    }
    downloadFile(patchCollapsedSubProcesses(currentXml), toBpmnFileName(fileName), "application/xml");
  }, [currentXml, fileName]);

  const handleExportSvg = useCallback(async () => {
    if (!modeler) return;
    if (hasBlockingErrors()) {
      useEditorStore.getState().setValidationBlockOpen(true);
      return;
    }
    try {
      const { svg } = (await modeler.saveSVG()) as { svg: string };
      const svgFileName = `${stripBpmnExtension(fileName)}.svg`;
      downloadFile(svg, svgFileName, "image/svg+xml");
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
      const pngBlob = await svgToPng(svg);
      const pngFileName = `${stripBpmnExtension(fileName)}.png`;
      downloadBlob(pngBlob, pngFileName);
    } catch (err) {
      console.error("Failed to export PNG:", err);
    }
  }, [modeler, fileName]);

  return {
    fileInputRef,
    handleNew,
    handleOpen,
    handleSave,
    handleExportBpmn,
    handleExportSvg,
    handleExportPng,
  };
}
