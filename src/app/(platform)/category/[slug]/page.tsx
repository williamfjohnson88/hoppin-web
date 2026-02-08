"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { Radio, LayoutGrid } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StreamGrid } from "@/components/stream/StreamGrid";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/lib/utils";
import type { StreamCardStream } from "@/components/stream/StreamCard";

interface CategoryData {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  _count: { streams: number };
}

interface StreamsResponse {
  streams: StreamCardStream[];
  total: number;
  page: number;
  limit: number;
}

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [category, setCategory] = useState<CategoryData | null>(null);
  const [liveStreams, setLiveStreams] = useState<StreamCardStream[]>([]);
  const [allStreams, setAllStreams] = useState<StreamCardStream[]>([]);
  const [loadingCategory, setLoadingCategory] = useState(true);
  const [loadingLive, setLoadingLive] = useState(true);
  const [loadingAll, setLoadingAll] = useState(true);
  const [liveTotal, setLiveTotal] = useState(0);
  const [allTotal, setAllTotal] = useState(0);
  const [allPage, setAllPage] = useState(1);
  const [allTotalPages, setAllTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // Fetch category metadata
  useEffect(() => {
    async function fetchCategory() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data: CategoryData[] = await res.json();
          const cat = data.find((c) => c.slug === slug);
          if (cat) {
            setCategory(cat);
          } else {
            setNotFound(true);
          }
        }
      } catch {
        // silently fail
      } finally {
        setLoadingCategory(false);
      }
    }
    fetchCategory();
  }, [slug]);

  // Fetch live streams for this category
  useEffect(() => {
    async function fetchLive() {
      setLoadingLive(true);
      try {
        const res = await fetch(
          `/api/streams?category=${slug}&live=true&sort=viewers&limit=20`
        );
        if (res.ok) {
          const data: StreamsResponse = await res.json();
          setLiveStreams(data.streams);
          setLiveTotal(data.total);
        }
      } catch {
        // silently fail
      } finally {
        setLoadingLive(false);
      }
    }
    fetchLive();
  }, [slug]);

  // Fetch all streams for this category
  const fetchAllStreams = useCallback(
    async (pageNum: number, append = false) => {
      if (!append) setLoadingAll(true);
      else setLoadingMore(true);

      try {
        const res = await fetch(
          `/api/streams?category=${slug}&sort=recent&limit=20&page=${pageNum}`
        );
        if (res.ok) {
          const data: StreamsResponse = await res.json();
          if (append) {
            setAllStreams((prev) => [...prev, ...data.streams]);
          } else {
            setAllStreams(data.streams);
          }
          setAllTotal(data.total);
          setAllPage(pageNum);
          setAllTotalPages(Math.ceil(data.total / data.limit));
        }
      } catch {
        // silently fail
      } finally {
        setLoadingAll(false);
        setLoadingMore(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    fetchAllStreams(1);
  }, [fetchAllStreams]);

  if (notFound) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="Category not found"
        description="The category you're looking for doesn't exist."
        action={
          <Button variant="primary" href="/">
            Back to Home
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-10">
      {/* Category header */}
      <SectionHeader
        title={category?.name ?? "Category"}
        subtitle={category?.description ?? undefined}
      />

      {/* Category stats */}
      {!loadingCategory && category && (
        <div className="flex items-center gap-6 text-sm text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Radio className="h-4 w-4 text-red-500" />
            <span>
              <span className="font-semibold text-zinc-200">
                {formatNumber(liveTotal)}
              </span>{" "}
              live now
            </span>
          </div>
          <div>
            <span className="font-semibold text-zinc-200">
              {formatNumber(allTotal)}
            </span>{" "}
            total streams
          </div>
        </div>
      )}

      {/* Live streams section */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Radio className="h-5 w-5 text-red-500" />
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Live Now
          </h2>
        </div>
        <StreamGrid
          streams={liveStreams}
          loading={loadingLive}
          emptyMessage={`No live streams in ${category?.name ?? "this category"}`}
        />
      </section>

      {/* All streams section */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-zinc-50">
          All {category?.name ?? ""} Streams
        </h2>
        <StreamGrid
          streams={allStreams}
          loading={loadingAll}
          emptyMessage={`No streams in ${category?.name ?? "this category"}`}
        />

        {!loadingAll && allPage < allTotalPages && (
          <div className="mt-8 flex justify-center">
            <Button
              variant="outline"
              size="lg"
              loading={loadingMore}
              onClick={() => fetchAllStreams(allPage + 1, true)}
            >
              Load More
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
