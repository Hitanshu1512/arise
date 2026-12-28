import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Base card: a glass panel that lights up under the cursor (see .glass and
// [data-spotlight] in globals.css). Pass spotlight={false} for large panels
// where the effect would be distracting, e.g. a form.
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  spotlight?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(({ className, spotlight = true, ...props }, ref) => (
  <div
    ref={ref}
    data-spotlight={spotlight ? "" : undefined}
    className={cn("glass rounded-card p-4 md:p-6", className)}
    {...props}
  />
));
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
