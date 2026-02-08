import React from "react";
import { Eye } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";

export interface ViewerCountProps {
  count: number;
  className?: string;
}

function ViewerCount({ count, className }: ViewerCountProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-sm text-zinc-300",
        className
      )}
    >
      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{formatNumber(count)}</span>
    </span>
  );
}

export { ViewerCount };
