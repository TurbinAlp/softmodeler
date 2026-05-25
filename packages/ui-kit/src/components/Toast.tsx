import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../lib/cn.js";

const toastVariants = cva(
  "pointer-events-auto relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-md border p-4 shadow-lg transition-all",
  {
    variants: {
      variant: {
        default: "border-sm-gray-200 bg-white text-sm-black",
        success:
          "border-sage-green bg-sage-green-faint text-sm-black",
        error:
          "border-red-400 bg-red-50 text-sm-black",
        info: "border-slate-blue bg-slate-blue-faint text-sm-black",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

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

    return (
      <div
        ref={ref}
        className={cn(toastVariants({ variant }), className)}
        role="alert"
        {...props}
      >
        <div className="grid gap-1">
          {title && (
            <div className="text-body font-semibold">{title}</div>
          )}
          {description && (
            <div className="text-body opacity-90">{description}</div>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-slate-blue focus:ring-offset-2"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    );
  }
);
Toast.displayName = "Toast";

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
      "fixed z-[100] flex max-h-screen w-full max-w-sm flex-col gap-2 pointer-events-none",
      positionClasses[position],
      className
    )}
  >
    {children}
  </div>
);
ToastContainer.displayName = "ToastContainer";

export { Toast, ToastContainer, toastVariants };
