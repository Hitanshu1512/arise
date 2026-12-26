import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Base card per design doc §4: void-900 surface, hairline border, no default
// shadow — depth comes from the inner top-edge highlight instead.
export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-card border border-void-700 bg-void-900 p-4 md:p-6",
        "shadow-[inset_0_1px_0_0_rgba(241,243,248,0.08)]",
        "transition-colors hover:border-ion-500/40",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mb-4 flex items-center justify-between", className)} {...props} />
  )
);
CardHeader.displayName = "CardHeader";

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("font-display text-display-md text-mist-100", className)} {...props} />
  )
);
CardTitle.displayName = "CardTitle";
