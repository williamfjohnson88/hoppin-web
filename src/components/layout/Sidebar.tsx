"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { X, Search as SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { REGIONS, STREAM_SIZES } from "@/lib/constants";
import { useFilterStore } from "@/lib/stores/filterStore";
import { useUIStore } from "@/lib/stores/uiStore";
import { Button } from "@/components/ui/Button";

const SIDEBAR_PATHS = ["/", "/following", "/tags"];
const SIDEBAR_PREFIXES = ["/category/"];

const TAGS = [
  "english",
  "new",
  "rising",
  "chill",
  "hype",
  "educational",
  "beginner",
  "pro",
  "collab",
  "q-and-a",
  "late-night",
];

function Sidebar() {
  const pathname = usePathname();
  const [tagSearch, setTagSearch] = useState("");
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  const showOnPath =
    SIDEBAR_PATHS.includes(pathname) ||
    SIDEBAR_PREFIXES.some((p) => pathname.startsWith(p));

  const regions = useFilterStore((s) => s.regions);
  const toggleRegion = useFilterStore((s) => s.toggleRegion);
  const streamSize = useFilterStore((s) => s.streamSize);
  const setStreamSize = useFilterStore((s) => s.setStreamSize);
  const tags = useFilterStore((s) => s.tags);
  const toggleTag = useFilterStore((s) => s.toggleTag);
  const resetFilters = useFilterStore((s) => s.resetFilters);

  const filteredTags = tagSearch
    ? TAGS.filter((t) => t.toLowerCase().includes(tagSearch.toLowerCase()))
    : TAGS;

  if (!sidebarOpen || !showOnPath) return null;

  return (
    <aside className="hidden w-64 shrink-0 border-l border-zinc-200 dark:border-zinc-800 lg:block">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto p-4">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Filters
          </h2>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Regions */}
        <div className="mb-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Regions
          </h3>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((region) => (
              <button
                key={region.value}
                type="button"
                onClick={() => toggleRegion(region.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  regions.includes(region.value)
                    ? "bg-hoppin-500 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                )}
              >
                {region.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stream Size */}
        <div className="mb-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Stream Size
          </h3>
          <div className="space-y-1">
            {STREAM_SIZES.map((size) => (
              <button
                key={size.value}
                type="button"
                onClick={() =>
                  setStreamSize(
                    streamSize === size.value ? null : size.value
                  )
                }
                className={cn(
                  "flex w-full flex-col items-start rounded-lg px-3 py-2 text-left transition-colors",
                  streamSize === size.value
                    ? "bg-hoppin-500/10 text-hoppin-500"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                )}
              >
                <span className="text-sm font-medium">{size.label}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-500">
                  {size.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Tags
          </h3>
          <div className="relative mb-2">
            <SearchIcon className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search tags..."
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              className="input-field pl-8 text-xs"
            />
          </div>
          <div className="max-h-40 overflow-y-auto">
            <div className="flex flex-wrap gap-1.5">
              {filteredTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
                    tags.includes(tag)
                      ? "bg-hoppin-500 text-white"
                      : "border border-zinc-300 text-zinc-600 hover:border-hoppin-500 hover:text-hoppin-500 dark:border-zinc-600 dark:text-zinc-400 dark:hover:border-hoppin-500 dark:hover:text-hoppin-400"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clear Filters */}
        <Button
          variant="ghost"
          size="sm"
          onClick={resetFilters}
          className="w-full text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          Clear Filters
        </Button>
      </div>
    </aside>
  );
}

export { Sidebar };
