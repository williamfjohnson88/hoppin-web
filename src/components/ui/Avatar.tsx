import React from "react";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";

const sizeMap = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
} as const;

export interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: keyof typeof sizeMap;
  fallback?: string;
  className?: string;
}

function Avatar({
  src,
  alt = "",
  size = "md",
  fallback,
  className,
}: AvatarProps) {
  const initials = fallback ? getInitials(fallback) : "?";

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={cn(
          "shrink-0 rounded-full border-2 border-zinc-200 object-cover dark:border-zinc-700",
          sizeMap[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border-2 border-zinc-200 bg-hoppin-500/10 font-semibold text-hoppin-500 dark:border-zinc-700",
        sizeMap[size],
        className
      )}
      aria-label={alt || fallback || "Avatar"}
    >
      {initials}
    </div>
  );
}

export { Avatar };
