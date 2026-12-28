import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

const badgeVariants = cva(
  "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 font-body text-caption font-medium uppercase tracking-wide",
  {
    variants: {
      variant: {
        gold: "bg-gold-500/15 text-gold-500",
        ion: "bg-ion-500/15 text-ion-500",
        verdant: "bg-verdant-500/15 text-verdant-500",
        crimson: "bg-crimson-500/15 text-crimson-500",
        neutral: "bg-void-800 text-mist-400",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
