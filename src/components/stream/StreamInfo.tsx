import React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LiveIndicator } from "@/components/stream/LiveIndicator";
import { ViewerCount } from "@/components/stream/ViewerCount";
import { StreamDuration } from "@/components/stream/StreamDuration";

export interface StreamInfoStream {
  title: string;
  description: string | null;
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

export interface StreamInfoProps {
  stream: StreamInfoStream;
  className?: string;
}

function StreamInfo({ stream, className }: StreamInfoProps) {
  const { title, description, isLive, viewerCount, startedAt, tags, category, user } =
    stream;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Row 1: Title + Live indicator */}
      <div className="flex items-start gap-3">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {title}
        </h1>
        {isLive && <LiveIndicator size="md" className="mt-1 shrink-0" />}
      </div>

      {/* Row 2: Creator info + Follow button */}
      <div className="flex items-center gap-3">
        <Avatar
          src={user.image}
          alt={user.displayName || user.username}
          fallback={user.displayName || user.username}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {user.displayName || user.username}
          </p>
          <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
            @{user.username}
          </p>
        </div>
        <Button variant="primary" size="sm">
          Follow
        </Button>
      </div>

      {/* Row 3: Category + Tags */}
      {(category || tags.length > 0) && (
        <div className="flex flex-wrap items-center gap-2">
          {category && (
            <Badge variant="category" size="md">
              {category.name}
            </Badge>
          )}
          {tags.map((tag) => (
            <Badge key={tag} variant="tag" size="sm">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Row 4: Description */}
      {description && (
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}

      {/* Row 5: Viewer count + Duration */}
      {isLive && (
        <div className="flex items-center gap-4">
          <ViewerCount count={viewerCount} className="text-zinc-500 dark:text-zinc-400" />
          {startedAt && (
            <StreamDuration startedAt={startedAt} className="text-zinc-500 dark:text-zinc-400" />
          )}
        </div>
      )}
    </div>
  );
}

export { StreamInfo };
