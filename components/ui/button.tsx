import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Three tiers only, per the design doc (§5) — restraint over coverage.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-button font-body font-semibold transition-[color,background-color,border-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary: "bg-gold-500 text-void-950 shadow-[0_0_0_0_rgba(232,176,75,0)] hover:shadow-[0_6px_24px_-6px_rgba(232,176,75,0.65)] hover:brightness-105 active:scale-[0.98]",
        secondary: "border border-white/10 bg-white/[0.03] text-mist-100 hover:border-ion-500/50 hover:bg-ion-500/10",
        ghost: "text-mist-400 hover:text-mist-100",
        destructive: "border border-crimson-500 text-crimson-500 hover:bg-crimson-500/10",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

/** Button styling for a Link that should look like a button. */
export function buttonClass(variant: "primary" | "secondary" | "ghost" = "primary", size: "sm" | "md" | "lg" = "md") {
  return cn(buttonVariants({ variant, size }));
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";
