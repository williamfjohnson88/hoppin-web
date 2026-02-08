"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Hash, Search as SearchIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/lib/utils";

interface TagData {
  id: string;
  name: string;
  slug: string;
  streamCount: number;
}

export default function TagsPage() {
  const [tags, setTags] = useState<TagData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchTags() {
      try {
        const res = await fetch("/api/tags");
        if (res.ok) {
          const data: TagData[] = await res.json();
          setTags(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }
    fetchTags();
  }, []);

  const filteredTags = useMemo(() => {
    if (!search.trim()) return tags;
    const q = search.toLowerCase();
    return tags.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
    );
  }, [tags, search]);

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Browse Tags"
        subtitle="Explore streams by topic"
      />

      {/* Search input */}
      <div className="relative max-w-md">
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tags..."
          className="input-field w-full pl-10"
        />
      </div>

      {/* Tag cloud / grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 15 }).map((_, i) => (
            <div key={i} className="card p-4">
              <Skeleton className="mb-2 h-5 w-20" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))}
        </div>
      ) : filteredTags.length === 0 ? (
        <EmptyState
          icon={Hash}
          title={search ? `No tags matching "${search}"` : "No tags found"}
          description="Tags are created when creators add them to their streams."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredTags.map((tag) => (
            <Link key={tag.id} href={`/?tags=${tag.slug}`}>
              <Card hover padding className="group transition-colors">
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4 shrink-0 text-hoppin-500" />
                  <span className="truncate font-medium text-zinc-900 group-hover:text-hoppin-500 dark:text-zinc-100">
                    {tag.name}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {formatNumber(tag.streamCount)}{" "}
                  {tag.streamCount === 1 ? "stream" : "streams"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
