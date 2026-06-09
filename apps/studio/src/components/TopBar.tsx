import { useNavigate, useParams } from "react-router";
import { IconButton } from "@softmodeler/ui-kit";
import { Box, Boxes, Code, AlertTriangle, PanelRight } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";
import { useAppsStore } from "../store/apps-store.js";

export function TopBar() {
  const navigate = useNavigate();
  // Read the app from the route param — reliable immediately on load, unlike
  // the editor-store currentAppId which is set a render later by an effect.
  const { appId } = useParams();
  const {
    validationIssues,
    showXmlViewer,
    showValidationPanel,
    showPropertiesPanel,
    toggleXmlViewer,
    toggleValidationPanel,
    togglePropertiesPanel,
  } = useEditorStore();
  const appName = useAppsStore((s) => s.apps.find((a) => a.id === appId)?.name);

  const errorCount = validationIssues.filter((i) => i.severity === "error").length;
  const warningCount = validationIssues.filter((i) => i.severity === "warning").length;

  return (
    <header className="flex h-12 items-center border-b border-slate-blue-faint bg-white px-3 shrink-0">
      {/* Left: logo + app breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={() => navigate("/app")}
          className="flex cursor-pointer items-center gap-2 rounded-md transition-opacity hover:opacity-75"
          title="Back to apps"
        >
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ background: "linear-gradient(135deg, var(--color-sage-green) 0%, var(--color-sage-green-soft) 100%)" }}
          >
            <Box size={16} color="#fff" />
          </div>
          <span className="text-[14px] font-semibold text-slate-blue whitespace-nowrap">SoftModeler</span>
        </button>
        <span className="flex items-center gap-1 text-[13px] min-w-0">
          <span className="text-slate-blue-muted">/</span>
          <button
            onClick={() => navigate("/app")}
            className="cursor-pointer rounded px-1.5 py-0.5 font-medium text-slate-blue-soft transition-colors hover:bg-slate-blue-faint hover:text-slate-blue"
          >
            Apps
          </button>
          {appName && (
            <>
              <span className="text-slate-blue-muted">/</span>
              <button
                onClick={() => appId && navigate(`/app/${appId}`)}
                className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 font-semibold text-slate-blue transition-colors hover:bg-slate-blue-faint"
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-md text-slate-blue"
                  style={{ background: "var(--color-slate-blue-faint)" }}
                >
                  <Boxes size={12} />
                </span>
                <span className="truncate">{appName}</span>
              </button>
            </>
          )}
        </span>
      </div>

      <div className="flex-1" />

      {/* Right: panel toggles */}
      <div className="flex items-center gap-1 relative">
        <div className="relative">
          <IconButton
            variant={showValidationPanel ? "secondary" : "ghost"}
            size="sm"
            onClick={toggleValidationPanel}
            tooltip={`Validation (${errorCount} errors, ${warningCount} warnings)`}
          >
            <AlertTriangle size={16} />
          </IconButton>
          {(errorCount > 0 || warningCount > 0) && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-status-error px-1 text-[10px] font-medium text-white pointer-events-none">
              {errorCount + warningCount}
            </span>
          )}
        </div>
        <IconButton variant={showXmlViewer ? "secondary" : "ghost"} size="sm" onClick={toggleXmlViewer} tooltip="XML Viewer (Ctrl+E)">
          <Code size={16} />
        </IconButton>
        <IconButton variant={showPropertiesPanel ? "secondary" : "ghost"} size="sm" onClick={togglePropertiesPanel} tooltip="Properties Panel">
          <PanelRight size={16} />
        </IconButton>
      </div>
    </header>
  );
}
