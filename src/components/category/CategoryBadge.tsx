import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface CategoryBadgeProps {
  name: string;
  slug: string;
  size?: "sm" | "md";
  className?: string;
}

function CategoryBadge({
  name,
  slug,
  size = "sm",
  className,
}: CategoryBadgeProps) {
  return (
    <Link
      href={`/category/${slug}`}
      className={cn("transition-opacity hover:opacity-80", className)}
    >
      <Badge variant="category" size={size}>
        {name}
      </Badge>
    </Link>
  );
}

export { CategoryBadge };
export type { CategoryBadgeProps };
