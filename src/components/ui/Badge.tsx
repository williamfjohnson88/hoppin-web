import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center font-medium",
  {
    variants: {
      variant: {
        default:
          "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
        live:
          "bg-red-500 text-white font-bold uppercase tracking-wide animate-livePulse",
        category:
          "bg-hoppin-500/10 text-hoppin-500 border border-hoppin-500/20",
        tag:
          "border border-zinc-300 text-zinc-600 dark:border-zinc-600 dark:text-zinc-400",
        success:
          "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        warning:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      },
      size: {
        sm: "text-xs px-2 py-0.5 rounded-md gap-1",
        md: "text-xs px-2.5 py-1 rounded-md gap-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  children: React.ReactNode;
}

function Badge({ className, variant, size, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
