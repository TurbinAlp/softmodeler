import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle size={20} />
            Cannot Save or Export
          </DialogTitle>
          <DialogDescription>
            Your process has {errors.length} validation{" "}
            {errors.length === 1 ? "error" : "errors"} that must be fixed
            before saving or exporting.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[240px] overflow-y-auto rounded-md border border-red-200 bg-red-50 p-3">
          <ul className="flex flex-col gap-2">
            {errors.map((err, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm">
                <AlertCircle
                  size={14}
                  className="mt-0.5 shrink-0 text-red-500"
                />
                <div className="min-w-0">
                  <span className="text-sm-black">{err.message}</span>
                  {err.elementId && (
                    <span className="ml-1 text-xs text-slate-blue-soft">
                      [{err.elementId}]
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter>
          <Button variant="default" size="sm" onClick={() => setOpen(false)}>
            OK, I'll fix these
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
