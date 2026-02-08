"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Heart, UserPlus, LogIn } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CreatorCard } from "@/components/creator/CreatorCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CreatorCardCreator } from "@/components/creator/CreatorCard";

interface FollowedUser {
  id: string;
  username: string;
  displayName: string | null;
  image: string | null;
  bio: string | null;
  streams: Array<{
    isLive: boolean;
    viewerCount: number;
    category: { name: string } | null;
  }>;
}

export default function FollowingPage() {
  const { data: session, status } = useSession();
  const [creators, setCreators] = useState<CreatorCardCreator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user) {
      setLoading(false);
      return;
    }

    async function fetchFollowing() {
      try {
        const res = await fetch("/api/follow?action=following");
        if (res.ok) {
          const data: FollowedUser[] = await res.json();

          const mapped: CreatorCardCreator[] = data.map((u) => {
            const liveStream = u.streams.find((s) => s.isLive);
            return {
              username: u.username,
              displayName: u.displayName ?? u.username,
              image: u.image,
              bio: u.bio,
              isLive: !!liveStream,
              viewerCount: liveStream?.viewerCount ?? 0,
              category: liveStream?.category?.name,
            };
          });

          // Sort: live creators first, then alphabetically
          mapped.sort((a, b) => {
            if (a.isLive && !b.isLive) return -1;
            if (!a.isLive && b.isLive) return 1;
            return a.displayName.localeCompare(b.displayName);
          });

          setCreators(mapped);
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }

    fetchFollowing();
  }, [session, status]);

  // Not authenticated
  if (status === "unauthenticated") {
    return (
      <div className="space-y-8">
        <SectionHeader title="Following" />
        <EmptyState
          icon={LogIn}
          title="Sign in to see who you follow"
          description="Create an account or sign in to follow your favorite creators."
          action={
            <Button variant="primary" href="/auth/signin">
              Sign In
            </Button>
          }
        />
      </div>
    );
  }

  // Loading state
  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <SectionHeader title="Following" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="card flex flex-col items-center gap-3 p-4">
              <Skeleton variant="circular" className="h-10 w-10" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Following"
        subtitle={
          creators.length > 0
            ? `${creators.length} creator${creators.length !== 1 ? "s" : ""}`
            : undefined
        }
      />

      {creators.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="You're not following anyone yet"
          description="Discover creators and follow them to see when they go live."
          action={
            <Button variant="primary" href="/">
              Discover Creators
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {creators.map((creator) => (
            <CreatorCard key={creator.username} creator={creator} />
          ))}
        </div>
      )}
    </div>
  );
}
