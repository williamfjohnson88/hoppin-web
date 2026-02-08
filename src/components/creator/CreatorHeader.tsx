import React from "react";
import { cn, formatNumber } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SocialLinks } from "@/components/creator/SocialLinks";

export interface CreatorHeaderCreator {
  username: string;
  displayName: string;
  image?: string | null;
  bio?: string | null;
  role: string;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    website?: string;
  } | null;
  followerCount: number;
  followingCount: number;
  streamCount: number;
  isLive: boolean;
}

export interface CreatorHeaderProps {
  creator: CreatorHeaderCreator;
  isOwnProfile: boolean;
  className?: string;
}

function CreatorHeader({ creator, isOwnProfile, className }: CreatorHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-8",
        className
      )}
    >
      {/* Avatar */}
      <Avatar
        src={creator.image}
        alt={creator.displayName}
        fallback={creator.displayName}
        size="xl"
        className="shrink-0"
      />

      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col items-center gap-4 md:items-start">
        {/* Name row */}
        <div className="flex flex-col items-center gap-2 md:items-start">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">{creator.displayName}</h1>
            {creator.role === "CREATOR" && (
              <Badge variant="category" size="md">
                Creator
              </Badge>
            )}
          </div>
          <p className="text-lg text-zinc-400">@{creator.username}</p>
        </div>

        {/* Live status */}
        <div>
          {creator.isLive ? (
            <Badge variant="live" size="sm">
              LIVE
            </Badge>
          ) : (
            <span className="text-sm text-zinc-500">Offline</span>
          )}
        </div>

        {/* Bio */}
        {creator.bio && (
          <p className="max-w-2xl text-zinc-400">{creator.bio}</p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <span className="font-semibold">{formatNumber(creator.followerCount)}</span>
            <span className="text-sm text-zinc-500">Followers</span>
          </div>
          <div className="flex flex-col items-center md:items-start">
            <span className="font-semibold">{formatNumber(creator.followingCount)}</span>
            <span className="text-sm text-zinc-500">Following</span>
          </div>
          <div className="flex flex-col items-center md:items-start">
            <span className="font-semibold">{formatNumber(creator.streamCount)}</span>
            <span className="text-sm text-zinc-500">Streams</span>
          </div>
        </div>

        {/* Social links */}
        {creator.socialLinks && (
          <SocialLinks links={creator.socialLinks} />
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          {isOwnProfile ? (
            <Button variant="outline" size="sm" href="/settings">
              Edit Profile
            </Button>
          ) : (
            <Button variant="primary" size="sm">
              Follow
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export { CreatorHeader };
