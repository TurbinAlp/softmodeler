import {
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
} from "@softmodeler/ui-kit";
import { AlertCircle } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";

export function ValidationBlockModal() {
  const open = useEditorStore((s) => s.validationBlockOpen);
  const issues = useEditorStore((s) => s.validationIssues);
  const setOpen = useEditorStore((s) => s.setValidationBlockOpen);

  const errors = issues.filter((i) => i.severity === "error");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm p-0 rounded-xl border-0 shadow-2xl overflow-hidden [&>button.absolute]:hidden">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-slate-blue-faint px-6 py-3 bg-status-error-faint">
          <AlertCircle size={18} className="text-red-600" />
          <DialogTitle className="text-[14px] font-semibold text-red-600">
            Cannot Save or Export
          </DialogTitle>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-[13px] leading-relaxed text-sm-black/80">
            Your process has{" "}
            <span className="font-semibold text-red-600">{errors.length}</span>{" "}
            validation {errors.length === 1 ? "error" : "errors"} that must be
            resolved before you can save or export.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-blue-faint px-6 py-3 bg-off-white">
          <Button
            variant="secondary"
            onClick={() => setOpen(false)}
            className="px-5"
          >
            Close
          </Button>
          <Button
            onClick={() => {
              setOpen(false);
              const { showValidationPanel, toggleValidationPanel } = useEditorStore.getState();
              if (!showValidationPanel) toggleValidationPanel();
            }}
            className="px-5"
            style={{ background: "var(--color-slate-blue)", color: "#fff" }}
          >
            Show Errors
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
