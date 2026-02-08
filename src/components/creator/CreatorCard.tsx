import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";

export interface CreatorCardCreator {
  username: string;
  displayName: string;
  image?: string | null;
  bio?: string | null;
  isLive: boolean;
  viewerCount: number;
  category?: string;
}

export interface CreatorCardProps {
  creator: CreatorCardCreator;
  className?: string;
}

function CreatorCard({ creator, className }: CreatorCardProps) {
  return (
    <Link
      href={`/creator/${creator.username}`}
      className={cn("block focus-ring rounded-xl", className)}
    >
      <Card hover padding className="flex flex-col items-center gap-3 text-center">
        <Avatar
          src={creator.image}
          alt={creator.displayName}
          fallback={creator.displayName}
          size="md"
        />

        <div className="w-full min-w-0">
          <p className="truncate font-semibold">{creator.displayName}</p>
          <p className="truncate text-sm text-zinc-400">@{creator.username}</p>
        </div>

        {creator.bio && (
          <p className="line-clamp-2 w-full text-sm text-zinc-500">
            {creator.bio}
          </p>
        )}

        <div className="flex items-center gap-2">
          {creator.isLive ? (
            <>
              <Badge variant="live" size="sm">
                LIVE
              </Badge>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                <Eye className="h-3 w-3" />
                {formatNumber(creator.viewerCount)}
              </span>
            </>
          ) : (
            <span className="text-sm text-zinc-500">Offline</span>
          )}
        </div>

        {creator.category && (
          <Badge variant="category" size="sm">
            {creator.category}
          </Badge>
        )}
      </Card>
    </Link>
  );
}

export { CreatorCard };
