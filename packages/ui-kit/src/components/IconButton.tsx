import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn.js";
import { Tooltip, TooltipTrigger, TooltipContent } from "./Tooltip.js";

const iconButtonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-slate-blue text-white hover:bg-slate-blue-soft",
        secondary:
          "border border-slate-blue text-slate-blue bg-transparent hover:bg-slate-blue-faint",
        ghost: "text-sm-gray-700 hover:bg-sage-green-faint hover:text-sage-green",
      },
      size: {
        sm: "h-8 w-8 [&>svg]:h-4 [&>svg]:w-4",
        md: "h-9 w-9 [&>svg]:h-[18px] [&>svg]:w-[18px]",
        lg: "h-10 w-10 [&>svg]:h-5 [&>svg]:w-5",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "md",
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  tooltip: string;
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant, size, tooltip, ...props }, ref) => {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className={cn(iconButtonVariants({ variant, size, className }))}
            ref={ref}
            aria-label={tooltip}
            {...props}
          />
        </TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    );
  }
);
IconButton.displayName = "IconButton";

export { IconButton, iconButtonVariants };
