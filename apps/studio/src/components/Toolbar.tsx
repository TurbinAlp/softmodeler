import { IconButton, Separator } from "@softmodeler/ui-kit";
import { useModeler } from "@softmodeler/modeler-core";
import { ZoomIn, ZoomOut, Maximize, RotateCcw } from "lucide-react";
import { useCallback } from "react";

export function Toolbar() {
  const modeler = useModeler();

  const zoomIn = useCallback(() => {
    if (!modeler) return;
    const canvas = modeler.get("canvas");
    canvas.zoom(canvas.zoom() * 1.2);
  }, [modeler]);

  const zoomOut = useCallback(() => {
    if (!modeler) return;
    const canvas = modeler.get("canvas");
    canvas.zoom(canvas.zoom() / 1.2);
  }, [modeler]);

  const fitViewport = useCallback(() => {
    if (!modeler) return;
    const canvas = modeler.get("canvas");
    canvas.zoom("fit-viewport");
  }, [modeler]);

  const resetZoom = useCallback(() => {
    if (!modeler) return;
    const canvas = modeler.get("canvas");
    canvas.zoom(1.0);
  }, [modeler]);

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 rounded-lg border border-slate-blue-faint bg-white/90 px-2 py-1 shadow-sm backdrop-blur-sm pointer-events-auto">
      <IconButton variant="ghost" size="sm" onClick={zoomIn} tooltip="Zoom In">
        <ZoomIn size={16} />
      </IconButton>

      <IconButton variant="ghost" size="sm" onClick={zoomOut} tooltip="Zoom Out">
        <ZoomOut size={16} />
      </IconButton>

      <Separator orientation="vertical" className="h-5" />

      <IconButton variant="ghost" size="sm" onClick={fitViewport} tooltip="Fit to Viewport">
        <Maximize size={16} />
      </IconButton>

      <IconButton variant="ghost" size="sm" onClick={resetZoom} tooltip="Reset Zoom (100%)">
        <RotateCcw size={16} />
      </IconButton>
    </div>
  );
}
