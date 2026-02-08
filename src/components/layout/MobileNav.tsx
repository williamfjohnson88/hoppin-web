"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { X, Search as SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, REGIONS, STREAM_SIZES } from "@/lib/constants";
import { useUIStore } from "@/lib/stores/uiStore";
import { useFilterStore } from "@/lib/stores/filterStore";
import { Button } from "@/components/ui/Button";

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

function MobileNav() {
  const [tagSearch, setTagSearch] = useState("");
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);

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

  // Lock body scroll when open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  if (!mobileMenuOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 animate-fadeIn"
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto bg-white dark:bg-zinc-900 shadow-xl animate-slideInRight">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
          <span className="text-lg font-black tracking-tight text-hoppin-500">
            HOPPIN
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 focus-ring"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          {/* Nav links */}
          <nav className="mb-6 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/following"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Following (0)
            </Link>
          </nav>

          {/* Search input */}
          <div className="relative mb-6">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search creators, streams..."
              className="input-field pl-9 text-sm"
            />
          </div>

          {/* Filter sections */}
          <div className="mb-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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

          <div className="mb-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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
                  <span className="text-xs text-zinc-500">
                    {size.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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

          {/* Clear Filters */}
          <button
            type="button"
            onClick={resetFilters}
            className="mb-6 w-full rounded-lg px-3 py-2 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            Clear Filters
          </button>

          {/* Action buttons */}
          <div className="space-y-2">
            <Button
              variant="primary"
              size="md"
              href="/dashboard"
              className="w-full"
            >
              Go Live
            </Button>
            <Button
              variant="outline"
              size="md"
              href="/auth/signin"
              className="w-full"
            >
              Sign Up
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { MobileNav };
