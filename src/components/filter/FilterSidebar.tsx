"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useFilterStore } from "@/lib/stores/filterStore";
import { RegionFilter } from "@/components/filter/RegionFilter";
import { SizeFilter } from "@/components/filter/SizeFilter";
import { TagFilter } from "@/components/filter/TagFilter";
import { Button } from "@/components/ui/Button";
import { X } from "lucide-react";

interface FilterSidebarProps {
  className?: string;
}

function FilterSidebar({ className }: FilterSidebarProps) {
  const { regions, streamSize, tags, resetFilters } = useFilterStore();

  const hasActiveFilters =
    regions.length > 0 || streamSize !== null || tags.length > 0;

  return (
    <aside className={cn("flex flex-col gap-6", className)}>
      {/* REGIONS */}
      <section>
        <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
          Regions
        </h4>
        <RegionFilter />
      </section>

      <div className="divider" />

      {/* STREAM SIZE */}
      <section>
        <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
          Stream Size
        </h4>
        <SizeFilter />
      </section>

      <div className="divider" />

      {/* TAGS */}
      <section>
        <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
          Tags
        </h4>
        <TagFilter />
      </section>

      {/* Clear All */}
      {hasActiveFilters && (
        <>
          <div className="divider" />
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="w-full justify-center gap-1.5 text-zinc-400 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
            Clear All
          </Button>
        </>
      )}
    </aside>
  );
}

export { FilterSidebar };
export type { FilterSidebarProps };
