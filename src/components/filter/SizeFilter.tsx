"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useFilterStore } from "@/lib/stores/filterStore";
import { STREAM_SIZES } from "@/lib/constants";

function SizeFilter() {
  const { streamSize, setStreamSize } = useFilterStore();

  return (
    <div className="flex flex-col gap-1">
      {STREAM_SIZES.map((size) => {
        const isSelected = streamSize === size.value;

        return (
          <button
            key={size.value}
            type="button"
            onClick={() =>
              setStreamSize(isSelected ? null : size.value)
            }
            className={cn(
              "rounded-md border-l-2 px-3 py-2.5 text-left transition-colors",
              isSelected
                ? "border-l-hoppin-500 bg-hoppin-500/5"
                : "border-l-transparent hover:bg-zinc-800/50"
            )}
          >
            <span className="block text-sm font-bold text-zinc-200">
              {size.label}
            </span>
            <span className="block text-xs text-zinc-500">
              {size.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export { SizeFilter };
