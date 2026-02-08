"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LiveIndicator } from "@/components/stream/LiveIndicator";
import { ViewerCount } from "@/components/stream/ViewerCount";
import { StreamDuration } from "@/components/stream/StreamDuration";

export interface StreamCardStream {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  isLive: boolean;
  viewerCount: number;
  startedAt: string | null;
  tags: string[];
  category: { name: string; slug: string } | null;
  user: {
    username: string;
    displayName: string | null;
    image: string | null;
  };
}

export interface StreamCardProps {
  stream: StreamCardStream;
  variant?: "default" | "compact" | "featured";
  className?: string;
}

function StreamCard({ stream, variant = "default", className }: StreamCardProps) {
  const { id, title, thumbnailUrl, isLive, viewerCount, startedAt, tags, category, user } =
    stream;

  const isCompact = variant === "compact";
  const isFeatured = variant === "featured";

  return (
    <Link
      href={`/stream/${user.username}`}
      className={cn(
        "group card block overflow-hidden transition-all duration-200",
        "hover:shadow-lg hover:border-hoppin-500/20",
        isFeatured && "col-span-1",
        className
      )}
    >
      {/* Thumbnail */}
      <div
        className={cn(
          "relative overflow-hidden rounded-t-xl bg-zinc-800",
          isCompact ? "aspect-[16/10]" : "aspect-video"
        )}
      >
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={title}
            className={cn(
              "h-full w-full object-cover transition-transform duration-300",
              "group-hover:scale-105"
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-800">
            <div className="text-sm text-zinc-500">No thumbnail</div>
          </div>
        )}

        {/* Featured gradient overlay */}
        {isFeatured && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        )}

        {/* Live overlay badges */}
        {isLive && (
          <>
            <div className="absolute left-2 top-2">
              <LiveIndicator size={isFeatured ? "md" : "sm"} />
            </div>
            <div className="absolute bottom-2 left-2">
              <ViewerCount
                count={viewerCount}
                className="rounded-md bg-black/60 px-1.5 py-0.5 text-xs backdrop-blur-sm"
              />
            </div>
            {startedAt && (
              <div className="absolute bottom-2 right-2">
                <StreamDuration
                  startedAt={startedAt}
                  className="rounded-md bg-black/60 px-1.5 py-0.5 text-xs backdrop-blur-sm"
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Info area */}
      <div className="p-3">
        {/* Row 1: Avatar + Username + Category */}
        <div className="flex items-center gap-2">
          <Avatar
            src={user.image}
            alt={user.displayName || user.username}
            fallback={user.displayName || user.username}
            size="sm"
          />
          <span className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {user.displayName || user.username}
          </span>
          {category && (
            <Badge variant="category" size="sm" className="ml-auto shrink-0">
              {category.name}
            </Badge>
          )}
        </div>

        {/* Row 2: Stream title */}
        <h3
          className={cn(
            "mt-2 font-medium text-zinc-900 dark:text-zinc-100",
            isFeatured ? "line-clamp-2 text-base" : "line-clamp-2 text-sm"
          )}
        >
          {title}
        </h3>

        {/* Row 3: Tags (hidden in compact) */}
        {!isCompact && tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="tag" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

export { StreamCard };
