"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Users,
  Radio,
  Grid3X3,
  Loader2,
  TrendingUp,
  ArrowRight,
  Tv,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";
import { useUIStore } from "@/lib/stores/uiStore";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SearchUser {
  id: string;
  username: string;
  displayName: string | null;
  image: string | null;
  role: string;
  _count?: { followers?: number };
}

interface SearchStream {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  viewerCount: number;
  isLive?: boolean;
  user: {
    username: string;
    displayName: string | null;
    image: string | null;
  };
  category: {
    name: string;
    slug: string;
  } | null;
}

interface SearchCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  _count?: { streams?: number };
}

interface SearchResults {
  users: SearchUser[];
  streams: SearchStream[];
  categories: SearchCategory[];
}

interface FlatItem {
  type: "creator" | "stream" | "category" | "section";
  id: string;
  href?: string;
  label: string;
  data?: SearchUser | SearchStream | SearchCategory;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function flattenResults(results: SearchResults): FlatItem[] {
  const items: FlatItem[] = [];

  if (results.users.length > 0) {
    items.push({ type: "section", id: "section-creators", label: "Creators" });
    for (const u of results.users) {
      items.push({
        type: "creator",
        id: `creator-${u.id}`,
        href: `/creator/${u.username}`,
        label: u.displayName || u.username,
        data: u,
      });
    }
  }

  if (results.streams.length > 0) {
    items.push({ type: "section", id: "section-streams", label: "Streams" });
    for (const s of results.streams) {
      items.push({
        type: "stream",
        id: `stream-${s.id}`,
        href: `/stream/${s.user.username}`,
        label: s.title,
        data: s,
      });
    }
  }

  if (results.categories.length > 0) {
    items.push({
      type: "section",
      id: "section-categories",
      label: "Categories",
    });
    for (const c of results.categories) {
      items.push({
        type: "category",
        id: `category-${c.id}`,
        href: `/category/${c.slug}`,
        label: c.name,
        data: c,
      });
    }
  }

  return items;
}

function getSelectableIndices(items: FlatItem[]): number[] {
  return items.reduce<number[]>((acc, item, i) => {
    if (item.type !== "section") acc.push(i);
    return acc;
  }, []);
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function CreatorRow({
  user,
  active,
}: {
  user: SearchUser;
  active: boolean;
}) {
  const initials = (user.displayName || user.username)
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors",
        active
          ? "bg-hoppin-500/10 text-hoppin-400"
          : "text-zinc-300 hover:bg-zinc-800/60"
      )}
    >
      {user.image ? (
        <img
          src={user.image}
          alt={user.displayName || user.username}
          className="h-9 w-9 shrink-0 rounded-full border-2 border-zinc-700 object-cover"
        />
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-zinc-700 bg-hoppin-500/10 text-xs font-semibold text-hoppin-500">
          {initials}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {user.displayName || user.username}
        </p>
        <p className="truncate text-xs text-zinc-500">@{user.username}</p>
      </div>

      {user._count?.followers != null && (
        <span className="shrink-0 text-xs text-zinc-500">
          {formatNumber(user._count.followers)} followers
        </span>
      )}

      <ArrowRight
        className={cn(
          "h-4 w-4 shrink-0 transition-opacity",
          active ? "opacity-100 text-hoppin-400" : "opacity-0"
        )}
      />
    </div>
  );
}

function StreamRow({
  stream,
  active,
}: {
  stream: SearchStream;
  active: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors",
        active
          ? "bg-hoppin-500/10 text-hoppin-400"
          : "text-zinc-300 hover:bg-zinc-800/60"
      )}
    >
      {/* Thumbnail mini */}
      <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-zinc-800">
        {stream.thumbnailUrl ? (
          <img
            src={stream.thumbnailUrl}
            alt={stream.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Tv className="h-4 w-4 text-zinc-600" />
          </div>
        )}
        {(stream.isLive ?? true) && (
          <span className="absolute bottom-0.5 left-0.5 rounded bg-red-500 px-1 py-px text-[8px] font-bold uppercase leading-tight text-white">
            LIVE
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{stream.title}</p>
        <p className="truncate text-xs text-zinc-500">
          {stream.user.displayName || stream.user.username}
          {stream.category && (
            <span className="text-zinc-600"> &middot; {stream.category.name}</span>
          )}
        </p>
      </div>

      <span className="shrink-0 text-xs text-zinc-500">
        {formatNumber(stream.viewerCount)} viewers
      </span>

      <ArrowRight
        className={cn(
          "h-4 w-4 shrink-0 transition-opacity",
          active ? "opacity-100 text-hoppin-400" : "opacity-0"
        )}
      />
    </div>
  );
}

function CategoryRow({
  category,
  active,
}: {
  category: SearchCategory;
  active: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors",
        active
          ? "bg-hoppin-500/10 text-hoppin-400"
          : "text-zinc-300 hover:bg-zinc-800/60"
      )}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-lg">
        {category.icon || <Grid3X3 className="h-4 w-4 text-zinc-500" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{category.name}</p>
        {category._count?.streams != null && (
          <p className="text-xs text-zinc-500">
            {formatNumber(category._count.streams)} streams
          </p>
        )}
      </div>

      <ArrowRight
        className={cn(
          "h-4 w-4 shrink-0 transition-opacity",
          active ? "opacity-100 text-hoppin-400" : "opacity-0"
        )}
      />
    </div>
  );
}

function SectionHeader({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
      {icon}
      {label}
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-3 px-3 py-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-9 w-9 shrink-0 animate-shimmer rounded-full bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 bg-[length:200%_100%]" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 w-32 animate-shimmer rounded bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 bg-[length:200%_100%]" />
            <div className="h-2.5 w-20 animate-shimmer rounded bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 bg-[length:200%_100%]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

function SearchDialog() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Default suggestions
  const [trendingStreams, setTrendingStreams] = useState<SearchStream[]>([]);
  const [trendingLoaded, setTrendingLoaded] = useState(false);

  const searchOpen = useUIStore((s) => s.searchOpen);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);

  const close = useCallback(() => {
    setSearchOpen(false);
    setQuery("");
    setResults(null);
    setActiveIndex(-1);
  }, [setSearchOpen]);

  // ------------------------------------------------------------------
  // Keyboard shortcut: Cmd+K / Ctrl+K
  // ------------------------------------------------------------------
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape" && searchOpen) {
        close();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, setSearchOpen, close]);

  // ------------------------------------------------------------------
  // Focus input when dialog opens
  // ------------------------------------------------------------------
  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    }
  }, [searchOpen]);

  // ------------------------------------------------------------------
  // Fetch trending streams once on open (default view)
  // ------------------------------------------------------------------
  useEffect(() => {
    if (searchOpen && !trendingLoaded) {
      fetch("/api/streams?live=true&limit=5&sort=viewers")
        .then((r) => r.json())
        .then((data) => {
          if (data.streams) setTrendingStreams(data.streams);
        })
        .catch(() => {})
        .finally(() => setTrendingLoaded(true));
    }
  }, [searchOpen, trendingLoaded]);

  // ------------------------------------------------------------------
  // Debounced search
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      setActiveIndex(-1);
      return;
    }

    setLoading(true);
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((data: SearchResults) => {
          setResults(data);
          setActiveIndex(-1);
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            console.error("Search error:", err);
          }
        })
        .finally(() => setLoading(false));
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // ------------------------------------------------------------------
  // Flat item list for keyboard navigation
  // ------------------------------------------------------------------
  const flatItems = useMemo<FlatItem[]>(() => {
    if (results) return flattenResults(results);

    // Default: show trending streams
    if (trendingStreams.length > 0) {
      const items: FlatItem[] = [
        { type: "section", id: "section-trending", label: "Trending Live" },
      ];
      for (const s of trendingStreams) {
        items.push({
          type: "stream",
          id: `trending-${s.id}`,
          href: `/stream/${s.user.username}`,
          label: s.title,
          data: s,
        });
      }
      return items;
    }

    return [];
  }, [results, trendingStreams]);

  const selectableIndices = useMemo(
    () => getSelectableIndices(flatItems),
    [flatItems]
  );

  // ------------------------------------------------------------------
  // Navigate to item
  // ------------------------------------------------------------------
  const navigateTo = useCallback(
    (item: FlatItem) => {
      if (item.href) {
        router.push(item.href);
        close();
      }
    },
    [router, close]
  );

  // ------------------------------------------------------------------
  // Keyboard navigation inside the dialog
  // ------------------------------------------------------------------
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (selectableIndices.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const currentPos = selectableIndices.indexOf(prev);
          const nextPos =
            currentPos < selectableIndices.length - 1 ? currentPos + 1 : 0;
          return selectableIndices[nextPos];
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const currentPos = selectableIndices.indexOf(prev);
          const nextPos =
            currentPos > 0
              ? currentPos - 1
              : selectableIndices.length - 1;
          return selectableIndices[nextPos];
        });
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = flatItems[activeIndex];
        if (item && item.type !== "section") {
          navigateTo(item);
        }
      }
    },
    [flatItems, activeIndex, selectableIndices, navigateTo]
  );

  // Keep the active item scrolled into view
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = listRef.current.querySelector(
      `[data-index="${activeIndex}"]`
    ) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // ------------------------------------------------------------------
  // Derived state
  // ------------------------------------------------------------------
  const hasQuery = query.trim().length > 0;
  const noResults =
    results &&
    results.users.length === 0 &&
    results.streams.length === 0 &&
    results.categories.length === 0;

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn"
        onClick={close}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Hoppin"
        onKeyDown={handleKeyDown}
        className={cn(
          "relative z-10 flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/95 shadow-2xl shadow-black/40 backdrop-blur-xl",
          "animate-slideDown"
        )}
      >
        {/* ----- Input ----- */}
        <div className="flex items-center border-b border-zinc-800">
          <Search className="ml-4 h-5 w-5 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creators, streams, categories..."
            className="flex-1 bg-transparent px-3 py-4 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
            autoComplete="off"
            spellCheck={false}
          />
          {loading && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-hoppin-500" />
          )}
          <button
            type="button"
            onClick={close}
            className="mr-2 rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ----- Results ----- */}
        <div
          ref={listRef}
          className="max-h-[50vh] overflow-y-auto overscroll-contain px-2 py-2 scrollbar-thin"
        >
          {/* Loading skeleton */}
          {loading && !results && <ResultSkeleton />}

          {/* No results state */}
          {!loading && hasQuery && noResults && (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <Search className="h-8 w-8 text-zinc-700" />
              <p className="text-sm text-zinc-400">
                No results for &quot;{query}&quot;
              </p>
              <p className="text-xs text-zinc-600">
                Try a different search term
              </p>
            </div>
          )}

          {/* Results list */}
          {flatItems.map((item, index) => {
            if (item.type === "section") {
              const iconMap: Record<string, React.ReactNode> = {
                Creators: <Users className="h-3.5 w-3.5" />,
                Streams: <Radio className="h-3.5 w-3.5" />,
                Categories: <Grid3X3 className="h-3.5 w-3.5" />,
                "Trending Live": <TrendingUp className="h-3.5 w-3.5" />,
              };
              return (
                <SectionHeader
                  key={item.id}
                  label={item.label}
                  icon={iconMap[item.label] || null}
                />
              );
            }

            const isActive = index === activeIndex;

            return (
              <div
                key={item.id}
                data-index={index}
                role="option"
                aria-selected={isActive}
                className="cursor-pointer"
                onClick={() => navigateTo(item)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                {item.type === "creator" && (
                  <CreatorRow
                    user={item.data as SearchUser}
                    active={isActive}
                  />
                )}
                {item.type === "stream" && (
                  <StreamRow
                    stream={item.data as SearchStream}
                    active={isActive}
                  />
                )}
                {item.type === "category" && (
                  <CategoryRow
                    category={item.data as SearchCategory}
                    active={isActive}
                  />
                )}
              </div>
            );
          })}

          {/* Empty default state (no trending data) */}
          {!loading && !hasQuery && flatItems.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <Search className="h-8 w-8 text-zinc-700" />
              <p className="text-sm text-zinc-500">
                Start typing to search...
              </p>
            </div>
          )}
        </div>

        {/* ----- Footer ----- */}
        <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-2">
          <div className="flex items-center gap-3 text-[11px] text-zinc-600">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                &uarr;
              </kbd>
              <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                &darr;
              </kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                &crarr;
              </kbd>
              select
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-zinc-600">
            <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
              ESC
            </kbd>
            <span>close</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export { SearchDialog };
