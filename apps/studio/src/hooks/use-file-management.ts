import { useCallback, useRef } from "react";
import { useModeler } from "@softmodeler/modeler-core";
import { useEditorStore } from "../store/editor-store.js";
import { DEFAULT_XML } from "../lib/default-xml.js";
import { downloadFile, downloadBlob, svgToPng } from "../lib/export-utils.js";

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
    input.accept = ".bpmn,.xml";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const xml = ev.target?.result as string;
        if (!modeler || !xml) return;
        void (modeler.importXML(xml) as Promise<unknown>).then(() => {
          setCurrentXml(xml);
          setFileName(file.name);
          markClean();
        });
      };
      reader.readAsText(file);
    };
    input.click();
  }, [modeler, setCurrentXml, setFileName, markClean]);

  const handleSave = useCallback(() => {
    downloadFile(currentXml, fileName, "application/xml");
    markClean();
  }, [currentXml, fileName, markClean]);

  const handleExportBpmn = useCallback(() => {
    downloadFile(currentXml, fileName, "application/xml");
  }, [currentXml, fileName]);

  const handleExportSvg = useCallback(async () => {
    if (!modeler) return;
    try {
      const { svg } = (await modeler.saveSVG()) as { svg: string };
      const svgFileName = fileName.replace(/\.(bpmn|xml)$/i, ".svg");
      downloadFile(svg, svgFileName, "image/svg+xml");
    } catch (err) {
      console.error("Failed to export SVG:", err);
    }
  }, [modeler, fileName]);

  const handleExportPng = useCallback(async () => {
    if (!modeler) return;
    try {
      const { svg } = (await modeler.saveSVG()) as { svg: string };
      const pngBlob = await svgToPng(svg);
      const pngFileName = fileName.replace(/\.(bpmn|xml)$/i, ".png");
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
