"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, Radio, Zap } from "lucide-react";
import { useFilterStore } from "@/lib/stores/filterStore";
import { FeaturedCarousel } from "@/components/stream/FeaturedCarousel";
import { StreamGrid } from "@/components/stream/StreamGrid";
import { CategoryTabs } from "@/components/category/CategoryTabs";
import { Button } from "@/components/ui/Button";
import { formatNumber } from "@/lib/utils";
import type { StreamCardStream } from "@/components/stream/StreamCard";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

interface StreamsResponse {
  streams: StreamCardStream[];
  total: number;
  page: number;
  limit: number;
}

export default function HomePage() {
  const [streams, setStreams] = useState<StreamCardStream[]>([]);
  const [featuredStreams, setFeaturedStreams] = useState<StreamCardStream[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [liveCount, setLiveCount] = useState(0);
  const [heroSearch, setHeroSearch] = useState("");

  const {
    categorySlug,
    regions,
    streamSize,
    tags,
    searchQuery,
    setCategory,
    setSearchQuery,
  } = useFilterStore();

  // Fetch categories on mount
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          // The API may return objects with _count; normalize
          const cats: CategoryItem[] = data.map(
            (c: { id: string; name: string; slug: string; icon?: string }) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              icon: c.icon ?? undefined,
            })
          );
          setCategories(cats);
        }
      } catch {
        // silently fail
      }
    }
    fetchCategories();
  }, []);

  // Fetch featured streams (top 5 live by viewers)
  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch("/api/streams?live=true&sort=viewers&limit=5");
        if (res.ok) {
          const data: StreamsResponse = await res.json();
          setFeaturedStreams(data.streams);
          setLiveCount(data.total);
        }
      } catch {
        // silently fail
      }
    }
    fetchFeatured();
  }, []);

  // Build query params from filters
  const buildParams = useCallback(
    (pageNum: number) => {
      const params = new URLSearchParams();
      if (categorySlug) params.set("category", categorySlug);
      if (regions.length > 0) params.set("region", regions.join(","));
      if (streamSize) params.set("size", streamSize);
      if (tags.length > 0) params.set("tags", tags.join(","));
      if (searchQuery) params.set("search", searchQuery);
      params.set("page", pageNum.toString());
      params.set("limit", "20");
      params.set("sort", "viewers");
      return params.toString();
    },
    [categorySlug, regions, streamSize, tags, searchQuery]
  );

  // Fetch streams when filters change
  useEffect(() => {
    let cancelled = false;

    async function fetchStreams() {
      setLoading(true);
      setPage(1);

      try {
        const res = await fetch(`/api/streams?${buildParams(1)}`);
        if (res.ok && !cancelled) {
          const data: StreamsResponse = await res.json();
          setStreams(data.streams);
          setTotalPages(Math.ceil(data.total / data.limit));
        }
      } catch {
        // silently fail
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchStreams();
    return () => {
      cancelled = true;
    };
  }, [buildParams]);

  // Load more handler
  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);

    try {
      const res = await fetch(`/api/streams?${buildParams(nextPage)}`);
      if (res.ok) {
        const data: StreamsResponse = await res.json();
        setStreams((prev) => [...prev, ...data.streams]);
        setPage(nextPage);
        setTotalPages(Math.ceil(data.total / data.limit));
      }
    } catch {
      // silently fail
    } finally {
      setLoadingMore(false);
    }
  };

  // Hero search handler
  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(heroSearch);
  };

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative py-12 text-center md:py-20">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
          <span className="bg-gradient-to-r from-orange-500 via-hoppin-500 to-purple-600 bg-clip-text text-transparent">
            Discover Live Creators
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-500 dark:text-zinc-400">
          Music, art, gaming, cooking, fitness, and more — all live.
        </p>

        {/* Search bar */}
        <form
          onSubmit={handleHeroSearch}
          className="mx-auto mt-8 flex max-w-lg items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search creators, streams..."
              className="input-field w-full pl-10 pr-4"
            />
          </div>
          <Button type="submit" variant="primary" size="md">
            Search
          </Button>
        </form>

        {/* Stats row */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
          <Zap className="h-4 w-4 text-hoppin-500" />
          <span>
            <span className="font-semibold text-hoppin-500">
              {formatNumber(liveCount)}
            </span>{" "}
            live now
          </span>
        </div>
      </section>

      {/* Featured Carousel */}
      {featuredStreams.length > 0 && (
        <section>
          <FeaturedCarousel streams={featuredStreams} />
        </section>
      )}

      {/* Category Tabs */}
      <section>
        <CategoryTabs
          categories={categories}
          activeSlug={categorySlug}
          onSelect={setCategory}
        />
      </section>

      {/* Ad Banner placeholder */}
      {/* AdBanner slot="headerLeaderboard" */}

      {/* Discover stream grid */}
      <section id="discover">
        <div className="mb-6 flex items-center gap-3">
          <Radio className="h-5 w-5 text-hoppin-500" />
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {categorySlug
              ? categories.find((c) => c.slug === categorySlug)?.name ?? "Streams"
              : "All Streams"}
          </h2>
        </div>

        <StreamGrid
          streams={streams}
          loading={loading}
          emptyMessage={
            searchQuery
              ? `No results for "${searchQuery}"`
              : "No streams found"
          }
        />

        {/* Load More */}
        {!loading && page < totalPages && (
          <div className="mt-8 flex justify-center">
            <Button
              variant="outline"
              size="lg"
              loading={loadingMore}
              onClick={handleLoadMore}
            >
              Load More
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
