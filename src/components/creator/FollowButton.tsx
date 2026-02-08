"use client";

import React, { useState, useCallback } from "react";
import { cn, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export interface FollowButtonProps {
  creatorId: string;
  initialFollowing: boolean;
  followerCount: number;
  onToggle?: (isFollowing: boolean) => void;
  className?: string;
}

function FollowButton({
  creatorId,
  initialFollowing,
  followerCount,
  onToggle,
  className,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(followerCount);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleToggle = useCallback(async () => {
    const nextFollowing = !isFollowing;
    const prevFollowing = isFollowing;
    const prevCount = count;

    // Optimistic update
    setIsFollowing(nextFollowing);
    setCount((c) => (nextFollowing ? c + 1 : c - 1));
    setIsLoading(true);

    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: creatorId,
          action: nextFollowing ? "follow" : "unfollow",
        }),
      });

      if (!res.ok) {
        throw new Error("Follow action failed");
      }

      onToggle?.(nextFollowing);
    } catch {
      // Revert on error
      setIsFollowing(prevFollowing);
      setCount(prevCount);
    } finally {
      setIsLoading(false);
    }
  }, [isFollowing, count, creatorId, onToggle]);

  const showUnfollow = isFollowing && isHovered;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        variant={isFollowing ? "outline" : "primary"}
        size="sm"
        loading={isLoading}
        onClick={handleToggle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          showUnfollow &&
            "border-red-500 text-red-500 hover:border-red-500 hover:text-red-500"
        )}
      >
        {showUnfollow ? "Unfollow" : isFollowing ? "Following" : "Follow"}
      </Button>
      <span className="text-sm text-zinc-400">{formatNumber(count)}</span>
    </div>
  );
}

export { FollowButton };
