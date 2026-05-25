import * as React from "react";
import { cn } from "../lib/cn.js";

export interface FormErrorProps
  extends React.HTMLAttributes<HTMLParagraphElement> {}

const FormError = React.forwardRef<HTMLParagraphElement, FormErrorProps>(
  ({ className, children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-micro text-red-500", className)}
      role="alert"
      {...props}
    >
      {children}
    </p>
  )
);
FormError.displayName = "FormError";

export { FormError };
