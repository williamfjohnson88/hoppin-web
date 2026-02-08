"use client";

import React, { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useFilterStore } from "@/lib/stores/filterStore";
import { Search } from "lucide-react";

interface TagData {
  name: string;
  slug: string;
  streamCount?: number;
}

const DEFAULT_TAGS: TagData[] = [
  { name: "English", slug: "english" },
  { name: "New", slug: "new" },
  { name: "Rising", slug: "rising" },
  { name: "Chill", slug: "chill" },
  { name: "Hype", slug: "hype" },
  { name: "Educational", slug: "educational" },
  { name: "Beginner", slug: "beginner" },
  { name: "Pro", slug: "pro" },
  { name: "Collab", slug: "collab" },
  { name: "Q&A", slug: "qa" },
  { name: "Late Night", slug: "late-night" },
];

interface TagFilterProps {
  tags?: TagData[];
}

function TagFilter({ tags }: TagFilterProps) {
  const [search, setSearch] = useState("");
  const { tags: selectedTags, toggleTag } = useFilterStore();

  const tagList = tags && tags.length > 0 ? tags : DEFAULT_TAGS;

  const filteredTags = useMemo(() => {
    if (!search.trim()) return tagList;
    const query = search.toLowerCase();
    return tagList.filter((tag) => tag.name.toLowerCase().includes(query));
  }, [search, tagList]);

  return (
    <div className="flex flex-col gap-2">
      {/* Search input */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Search tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-8 text-xs"
        />
      </div>

      {/* Tag chips */}
      <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
        {filteredTags.map((tag) => {
          const isSelected = selectedTags.includes(tag.slug);

          return (
            <button
              key={tag.slug}
              type="button"
              onClick={() => toggleTag(tag.slug)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                isSelected
                  ? "bg-hoppin-500/20 text-hoppin-500"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300"
              )}
            >
              {tag.name}
              {tag.streamCount !== undefined && (
                <span className="ml-1 text-zinc-600">{tag.streamCount}</span>
              )}
            </button>
          );
        })}

        {filteredTags.length === 0 && (
          <p className="py-2 text-xs text-zinc-500">No tags found</p>
        )}
      </div>
    </div>
  );
}

export { TagFilter };
export type { TagFilterProps, TagData };
