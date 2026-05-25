import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Info, CheckCircle2, AlertCircle, X } from "lucide-react";
import { cn } from "../lib/cn.js";

/* ------------------------------------------------------------------ */
/*  Variant config                                                     */
/* ------------------------------------------------------------------ */

const variantConfig = {
  info: {
    icon: Info,
    accentClass: "border-l-slate-blue",
    bgClass: "bg-slate-blue-faint/40",
    iconClass: "text-slate-blue",
  },
  success: {
    icon: CheckCircle2,
    accentClass: "border-l-sage-green",
    bgClass: "bg-sage-green-faint/40",
    iconClass: "text-sage-green",
  },
  error: {
    icon: AlertCircle,
    accentClass: "border-l-red-500",
    bgClass: "bg-red-50/50",
    iconClass: "text-red-600",
  },
} as const;

/* ------------------------------------------------------------------ */
/*  CVA                                                                */
/* ------------------------------------------------------------------ */

const toastVariants = cva(
  "pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-lg border-l-[3.5px] bg-white p-3.5 shadow-[0_8px_24px_rgba(26,26,26,0.12),0_2px_8px_rgba(26,26,26,0.06)] animate-[sm-toast-slide-in_0.35s_cubic-bezier(0.16,1,0.3,1)_forwards]",
  {
    variants: {
      variant: {
        default: "border-l-slate-blue",
        info: "border-l-slate-blue",
        success: "border-l-sage-green",
        error: "border-l-red-500",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

/* ------------------------------------------------------------------ */
/*  Toast                                                              */
/* ------------------------------------------------------------------ */

export interface ToastProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof toastVariants> {
  title?: string;
  description?: string;
  onClose?: () => void;
  open?: boolean;
}

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ className, variant, title, description, onClose, open = true, ...props }, ref) => {
    if (!open) return null;

    const resolvedVariant = variant === "default" || !variant ? "info" : variant;
    const config = variantConfig[resolvedVariant as keyof typeof variantConfig] ?? variantConfig.info;
    const Icon = config.icon;

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(toastVariants({ variant }), className)}
        {...props}
      >
        {/* Faint variant background wash */}
        <div className={cn("absolute inset-0 pointer-events-none", config.bgClass)} />

        {/* Icon */}
        <div className={cn("relative shrink-0 mt-0.5", config.iconClass)}>
          <Icon size={18} strokeWidth={2} />
        </div>

        {/* Content */}
        <div className="relative flex-1 min-w-0">
          {title && (
            <p className="m-0 text-[13px] font-semibold leading-5 text-sm-black">
              {title}
            </p>
          )}
          {description && (
            <p className="m-0 mt-0.5 text-[12.5px] leading-[18px] text-slate-blue-soft">
              {description}
            </p>
          )}
        </div>

        {/* Dismiss button */}
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="relative shrink-0 flex items-center justify-center w-6 h-6 rounded-md border-none bg-transparent text-slate-blue-soft cursor-pointer p-0 transition-colors duration-150 hover:bg-slate-blue/10 hover:text-slate-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-blue focus-visible:ring-offset-1"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        )}

        {/* Bottom progress bar */}
        <div className="absolute bottom-0 left-0 h-0.5 bg-current opacity-40 animate-[sm-toast-progress_5s_linear_forwards]" />
      </div>
    );
  },
);
Toast.displayName = "Toast";

/* ------------------------------------------------------------------ */
/*  ToastContainer                                                     */
/* ------------------------------------------------------------------ */

export interface ToastContainerProps {
  children?: React.ReactNode;
  className?: string;
  position?:
    | "top-right"
    | "top-left"
    | "bottom-right"
    | "bottom-left"
    | "top-center"
    | "bottom-center";
}

const positionClasses: Record<NonNullable<ToastContainerProps["position"]>, string> = {
  "top-right": "top-4 right-4",
  "top-left": "top-4 left-4",
  "bottom-right": "bottom-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
};

const ToastContainer: React.FC<ToastContainerProps> = ({
  children,
  className,
  position = "bottom-right",
}) => (
  <div
    className={cn(
      "fixed z-[100] flex max-h-screen w-full max-w-sm flex-col-reverse gap-2 pointer-events-none",
      positionClasses[position],
      className,
    )}
  >
    {children}
  </div>
);
ToastContainer.displayName = "ToastContainer";

export { Toast, ToastContainer, toastVariants };
