import * as React from "react";
import { useNavigate } from "react-router";
import { Plus, Upload, GitBranch } from "lucide-react";
import {
  CreateModelDialog,
  type CreateModelResult,
  type ImportModelResult,
} from "../components/CreateModelDialog.js";

export function WelcomePage() {
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const handleCreate = (result: CreateModelResult) => {
    setDialogOpen(false);
    navigate("/editor", { state: result });
  };

  const handleImport = (result: ImportModelResult) => {
    setDialogOpen(false);
    navigate("/editor", { state: result });
  };

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-off-white">
      {/* Dot pattern background */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--color-slate-blue-line) 0.5px, transparent 0.5px)",
          backgroundSize: "32px 32px",
          opacity: 0.4,
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-10">
        {/* Logo / Branding */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{
              background: "linear-gradient(135deg, var(--color-slate-blue) 0%, var(--color-slate-blue-soft) 100%)",
              boxShadow: "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 25%, transparent)",
            }}
          >
            <GitBranch size={30} color="#fff" />
          </div>
          <div className="flex flex-col items-center gap-1">
            <h1
              className="text-[28px] font-bold tracking-[-0.02em]"
              style={{ color: "var(--color-sm-black)" }}
            >
              SoftModeler
            </h1>
            <p className="text-[14px]" style={{ color: "var(--color-slate-blue-soft)" }}>
              Flowable BPMN 2.0 Process Designer
            </p>
          </div>
        </div>

        {/* Action cards */}
        <div className="flex gap-4">
          <button
            onClick={() => setDialogOpen(true)}
            className="group flex w-[220px] flex-col items-center gap-4 rounded-2xl border-[1.5px] bg-white px-8 py-8 transition-all"
            style={{
              borderColor: "var(--color-slate-blue-line)",
              boxShadow: "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue)";
              e.currentTarget.style.boxShadow =
                "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
              e.currentTarget.style.boxShadow =
                "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)";
            }}
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl transition-colors"
              style={{ background: "var(--color-slate-blue-faint)", color: "var(--color-slate-blue)" }}
            >
              <Plus size={24} />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[15px] font-semibold"
                style={{ color: "var(--color-sm-black)" }}
              >
                Create New
              </span>
              <span className="text-[12px]" style={{ color: "var(--color-slate-blue-soft)" }}>
                Start a new model
              </span>
            </div>
          </button>

          <button
            onClick={() => setDialogOpen(true)}
            className="group flex w-[220px] flex-col items-center gap-4 rounded-2xl border-[1.5px] bg-white px-8 py-8 transition-all"
            style={{
              borderColor: "var(--color-slate-blue-line)",
              boxShadow: "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue)";
              e.currentTarget.style.boxShadow =
                "0 4px 16px color-mix(in srgb, var(--color-slate-blue) 12%, transparent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--color-slate-blue-line)";
              e.currentTarget.style.boxShadow =
                "0 1px 4px color-mix(in srgb, var(--color-slate-blue) 6%, transparent)";
            }}
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl transition-colors"
              style={{ background: "var(--color-sage-green-faint)", color: "var(--color-sage-green)" }}
            >
              <Upload size={22} />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[15px] font-semibold"
                style={{ color: "var(--color-sm-black)" }}
              >
                Import
              </span>
              <span className="text-[12px]" style={{ color: "var(--color-slate-blue-soft)" }}>
                Open existing file
              </span>
            </div>
          </button>
        </div>
      </div>

      <CreateModelDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
        onImport={handleImport}
      />
    </div>
  );
}
