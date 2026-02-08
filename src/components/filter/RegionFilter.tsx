"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useFilterStore } from "@/lib/stores/filterStore";
import { REGIONS } from "@/lib/constants";

function RegionFilter() {
  const { regions, toggleRegion } = useFilterStore();

  return (
    <div className="flex flex-wrap gap-2">
      {REGIONS.map((region) => {
        const isSelected = regions.includes(region.value);

        return (
          <button
            key={region.value}
            type="button"
            onClick={() => toggleRegion(region.value)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
              isSelected
                ? "border-hoppin-500/30 bg-hoppin-500/20 text-hoppin-500"
                : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300"
            )}
          >
            {region.label}
          </button>
        );
      })}
    </div>
  );
}

export { RegionFilter };
