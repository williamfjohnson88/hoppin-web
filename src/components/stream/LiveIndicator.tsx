import React from "react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

export interface LiveIndicatorProps {
  size?: "sm" | "md";
  className?: string;
}

function LiveIndicator({ size = "sm", className }: LiveIndicatorProps) {
  return (
    <Badge
      variant="live"
      size={size}
      className={cn("gap-1.5", className)}
    >
      <span
        className={cn(
          "rounded-full bg-white",
          size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2"
        )}
        aria-hidden="true"
      />
      <span className={size === "sm" ? "text-xs" : "text-sm"}>LIVE</span>
    </Badge>
  );
}

export { LiveIndicator };
