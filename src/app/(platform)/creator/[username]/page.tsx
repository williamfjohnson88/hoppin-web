import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Radio, Video } from "lucide-react";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
import { getCurrentUser } from "@/lib/auth/session";
import { CreatorHeader } from "@/components/creator/CreatorHeader";
import { StreamCard } from "@/components/stream/StreamCard";
import { StreamGrid } from "@/components/stream/StreamGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ReportButton } from "@/components/moderation/ReportButton";
import type { StreamCardStream } from "@/components/stream/StreamCard";

interface PageProps {
  params: Promise<{ username: string }>;
}

async function getCreatorData(username: string) {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      image: true,
      bio: true,
      role: true,
      socialLinks: true,
      createdAt: true,
      _count: {
        select: {
          followers: true,
          following: true,
          streams: true,
        },
      },
      streams: {
        take: 20,
        orderBy: [{ isLive: "desc" }, { createdAt: "desc" }],
        include: {
          category: { select: { name: true, slug: true } },
          user: {
            select: {
              username: true,
              displayName: true,
              image: true,
            },
          },
        },
      },
    },
  });

  return user;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const user = await getCreatorData(username);

  if (!user) {
    return { title: "Creator Not Found | Hoppin" };
  }

  const name = user.displayName ?? user.username ?? username;

  return {
    title: `${name} | Hoppin`,
    description: user.bio ?? `${name}'s profile on Hoppin`,
    openGraph: {
      title: `${name} | Hoppin`,
      description: user.bio ?? `${name}'s profile on Hoppin`,
      images: user.image ? [user.image] : [],
    },
  };
}

export default async function CreatorPage({ params }: PageProps) {
  const { username } = await params;
  const user = await getCreatorData(username);

  if (!user || !user.username) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === user.id;

  // Parse social links from JSON
  const socialLinks = user.socialLinks as {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    website?: string;
  } | null;

  // Separate live and past streams
  const liveStream = user.streams.find((s) => s.isLive);
  const pastStreams = user.streams.filter((s) => !s.isLive);

  // Map streams to StreamCardStream type
  const mapStream = (s: (typeof user.streams)[number]): StreamCardStream => ({
    id: s.id,
    title: s.title,
    thumbnailUrl: s.thumbnailUrl,
    isLive: s.isLive,
    viewerCount: s.viewerCount,
    startedAt: s.startedAt?.toISOString() ?? null,
    tags: s.tags ?? [],
    category: s.category,
    user: {
      username: s.user.username ?? "",
      displayName: s.user.displayName,
      image: s.user.image,
    },
  });

  return (
    <div className="space-y-10">
      {/* Creator Header */}
      <div className="relative">
        <CreatorHeader
          creator={{
            username: user.username,
            displayName: user.displayName ?? user.username,
            image: user.image,
            bio: user.bio,
            role: user.role,
            socialLinks,
            followerCount: user._count.followers,
            followingCount: user._count.following,
            streamCount: user._count.streams,
            isLive: !!liveStream,
          }}
          isOwnProfile={isOwnProfile}
        />

        {/* Report user button - only visible for logged in users viewing another profile */}
        {currentUser && !isOwnProfile && (
          <div className="absolute right-0 top-0">
            <ReportButton
              targetType="user"
              targetId={user.id}
              targetName={user.displayName ?? user.username}
            />
          </div>
        )}
      </div>

      {/* Live Now Section */}
      {liveStream && (
        <section>
          <SectionHeader
            badge="LIVE"
            title="Live Now"
          />
          <div className="max-w-md">
            <StreamCard
              stream={mapStream(liveStream)}
              variant="featured"
            />
          </div>
        </section>
      )}

      {/* Past Streams Section */}
      <section>
        <SectionHeader
          title="Past Streams"
          subtitle={
            pastStreams.length > 0
              ? `${pastStreams.length} recent stream${pastStreams.length !== 1 ? "s" : ""}`
              : undefined
          }
        />

        {pastStreams.length > 0 ? (
          <StreamGrid
            streams={pastStreams.map(mapStream)}
            emptyMessage="No past streams"
          />
        ) : (
          <EmptyState
            icon={Video}
            title="No streams yet"
            description={
              isOwnProfile
                ? "Go live and start streaming to your audience."
                : `${user.displayName ?? user.username} hasn't streamed yet.`
            }
            action={
              isOwnProfile ? (
                <Button variant="primary" href="/dashboard">
                  Go Live
                </Button>
              ) : (
                <Button variant="outline" href="/">
                  Discover Streams
                </Button>
              )
            }
          />
        )}
      </section>
    </div>
  );
}
