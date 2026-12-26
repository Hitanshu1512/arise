import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Three tiers only, per the design doc (§5) — restraint over coverage.
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-button font-body font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary: "bg-gold-500 text-void-950 hover:bg-gold-500/90 active:scale-[0.98]",
        secondary: "border border-void-700 text-mist-100 hover:bg-void-800",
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

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";
