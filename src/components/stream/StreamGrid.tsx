import React from "react";
import { Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { StreamCard, type StreamCardStream } from "@/components/stream/StreamCard";

export interface StreamGridProps {
  streams: StreamCardStream[];
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
}

function StreamGridSkeleton() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <Skeleton variant="rectangular" className="aspect-video w-full" />
          <div className="space-y-2 p-3">
            <div className="flex items-center gap-2">
              <Skeleton variant="circular" className="h-8 w-8" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </>
  );
}

function StreamGrid({
  streams,
  loading = false,
  emptyMessage = "No streams found",
  className,
}: StreamGridProps) {
  if (!loading && streams.length === 0) {
    return (
      <EmptyState
        icon={Radio}
        title={emptyMessage}
        description="Check back later or explore different categories to find live streams."
        className={className}
      />
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {loading ? <StreamGridSkeleton /> : (
        streams.map((stream) => (
          <StreamCard key={stream.id} stream={stream} />
        ))
      )}
    </div>
  );
}

export { StreamGrid };
