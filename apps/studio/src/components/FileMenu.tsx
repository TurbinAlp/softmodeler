import type { ReactNode } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
  Separator,
} from "@softmodeler/ui-kit";
import {
  FilePlus,
  FolderOpen,
  Save,
  FileDown,
  FileImage,
  FileCode,
} from "lucide-react";
import { useState } from "react";
import { useFileManagement } from "../hooks/use-file-management.js";

export function FileMenu() {
  const [open, setOpen] = useState(false);
  const {
    handleNew,
    handleOpen,
    handleSave,
    handleExportBpmn,
    handleExportSvg,
    handleExportPng,
  } = useFileManagement();

  const close = () => setOpen(false);

  const action = (fn: () => void | Promise<void>) => () => {
    close();
    void fn();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm">
          File
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-52 p-1">
        <MenuItem icon={<FilePlus size={16} />} label="New" shortcut="Ctrl+N" onClick={action(handleNew)} />
        <MenuItem icon={<FolderOpen size={16} />} label="Open..." shortcut="Ctrl+O" onClick={action(handleOpen)} />
        <MenuItem icon={<Save size={16} />} label="Save" shortcut="Ctrl+S" onClick={action(handleSave)} />
        <Separator className="my-1" />
        <MenuItem icon={<FileCode size={16} />} label="Export BPMN" onClick={action(handleExportBpmn)} />
        <MenuItem icon={<FileDown size={16} />} label="Export SVG" onClick={action(handleExportSvg)} />
        <MenuItem icon={<FileImage size={16} />} label="Export PNG" onClick={action(handleExportPng)} />
      </PopoverContent>
    </Popover>
  );
}

function MenuItem({
  icon,
  label,
  shortcut,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  shortcut?: string;
  onClick: () => void;
}) {
  return (
    <button
      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-sm-black hover:bg-slate-blue-faint transition-colors"
      onClick={onClick}
    >
      <span className="text-slate-blue-soft">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && (
        <span className="text-xs text-slate-blue-soft">{shortcut}</span>
      )}
    </button>
  );
}
