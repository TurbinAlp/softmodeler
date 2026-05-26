import {
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
} from "@softmodeler/ui-kit";
import { AlertTriangle } from "lucide-react";
import { useEditorStore } from "../store/editor-store.js";

export function UnsavedChangesModal() {
  const open = useEditorStore((s) => s.unsavedModalOpen);
  const setOpen = useEditorStore((s) => s.setUnsavedModalOpen);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm p-0 rounded-xl border-0 shadow-2xl overflow-hidden [&>button.absolute]:hidden">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-[#E8EEF2] px-6 py-3 bg-[#FFFBEB]">
          <AlertTriangle size={18} className="text-amber-600" />
          <DialogTitle className="text-[14px] font-semibold text-amber-600">
            Unsaved Changes
          </DialogTitle>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-[13px] leading-relaxed text-[#1A1A1A]/80">
            If you reload this page, all unsaved changes will be permanently
            lost. Save your work first, or continue reloading.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF2] px-6 py-3 bg-[#F8F9FA]">
          <Button
            variant="secondary"
            onClick={() => setOpen(false)}
            className="px-5"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setOpen(false);
              window.location.reload();
            }}
            className="px-5"
            style={{ background: "#B91C1C", color: "#fff" }}
          >
            Reload Anyway
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
