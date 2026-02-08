import React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "./Badge";

export interface SectionHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

function SectionHeader({
  badge,
  title,
  subtitle,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("mb-6 md:mb-8", className)}>
      {badge && (
        <Badge variant="category" size="sm" className="mb-3">
          {badge}
        </Badge>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-base text-zinc-500 dark:text-zinc-400 md:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export { SectionHeader };
