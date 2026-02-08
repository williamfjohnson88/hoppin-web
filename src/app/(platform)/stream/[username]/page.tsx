import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
import { getCurrentUser } from "@/lib/auth/session";
import { StreamPlayer } from "@/components/stream/StreamPlayer";
import { StreamInfo } from "@/components/stream/StreamInfo";
import { LiveChat } from "@/components/chat/LiveChat";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { FollowButton } from "@/components/creator/FollowButton";
import { ReportButton } from "@/components/moderation/ReportButton";
import { formatNumber } from "@/lib/utils";

interface PageProps {
  params: Promise<{ username: string }>;
}

async function getStreamData(username: string) {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      image: true,
      bio: true,
      role: true,
      _count: { select: { followers: true } },
      streams: {
        orderBy: [{ isLive: "desc" }, { createdAt: "desc" }],
        take: 1,
        include: {
          category: { select: { name: true, slug: true } },
        },
      },
    },
  });

  return user;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const user = await getStreamData(username);

  if (!user) {
    return { title: "Stream Not Found | Hoppin" };
  }

  const activeStream = user.streams[0];
  const title = activeStream?.isLive
    ? `${activeStream.title} - ${user.displayName ?? user.username} | Hoppin`
    : `${user.displayName ?? user.username} | Hoppin`;

  return {
    title,
    description: activeStream?.isLive
      ? `Watch ${user.displayName ?? user.username} live on Hoppin`
      : `${user.displayName ?? user.username}'s stream page on Hoppin`,
    openGraph: {
      title,
      images: activeStream?.thumbnailUrl ? [activeStream.thumbnailUrl] : [],
    },
  };
}

export default async function StreamPage({ params }: PageProps) {
  const { username } = await params;
  const user = await getStreamData(username);

  if (!user || !user.username) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  const activeStream = user.streams[0] ?? null;
  const isLive = activeStream?.isLive ?? false;

  // Check if current user follows this creator
  let isFollowing = false;
  if (currentUser && currentUser.id !== user.id) {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: user.id,
        },
      },
    });
    isFollowing = !!follow;
  }

  return (
    <div className="space-y-6">
      {/* Stream Player */}
      <StreamPlayer
        playbackId={activeStream?.muxPlaybackId}
        playbackUrl={activeStream?.playbackUrl}
        thumbnailUrl={activeStream?.thumbnailUrl}
        isLive={isLive}
        username={user.username}
        viewerCount={isLive ? activeStream?.viewerCount : undefined}
      />

      {/* Below player: two columns on desktop */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: Stream info */}
        <div className="lg:col-span-2">
          {activeStream ? (
            <StreamInfo
              stream={{
                title: activeStream.title,
                description: null,
                isLive: activeStream.isLive,
                viewerCount: activeStream.viewerCount,
                startedAt: activeStream.startedAt?.toISOString() ?? null,
                tags: activeStream.tags ?? [],
                category: activeStream.category,
                user: {
                  username: user.username,
                  displayName: user.displayName,
                  image: user.image,
                },
              }}
            />
          ) : (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {user.displayName ?? user.username}
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400">
                This creator is not currently streaming.
              </p>
              <Link
                href={`/creator/${user.username}`}
                className="text-sm font-medium text-hoppin-500 hover:underline"
              >
                View full profile
              </Link>
            </div>
          )}
        </div>

        {/* Right column: Creator sidebar */}
        <div className="space-y-4">
          {/* Creator card */}
          <Card padding>
            <div className="flex flex-col items-center gap-3 text-center">
              <Link href={`/creator/${user.username}`}>
                <Avatar
                  src={user.image}
                  alt={user.displayName ?? user.username}
                  fallback={user.displayName ?? user.username}
                  size="lg"
                />
              </Link>
              <div>
                <Link
                  href={`/creator/${user.username}`}
                  className="font-semibold text-zinc-900 hover:text-hoppin-500 dark:text-zinc-100"
                >
                  {user.displayName ?? user.username}
                </Link>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  @{user.username}
                </p>
              </div>

              <p className="text-sm text-zinc-400">
                {formatNumber(user._count.followers)} followers
              </p>

              {currentUser && currentUser.id !== user.id && (
                <FollowButton
                  creatorId={user.id}
                  initialFollowing={isFollowing}
                  followerCount={user._count.followers}
                />
              )}

              {/* Report button - only for logged in users viewing another creator's stream */}
              {currentUser && currentUser.id !== user.id && activeStream && (
                <ReportButton
                  targetType="stream"
                  targetId={activeStream.id}
                  targetName={`${user.displayName ?? user.username}'s stream`}
                />
              )}
            </div>
          </Card>

          {/* About section */}
          {user.bio && (
            <Card padding>
              <h3 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                About {user.displayName ?? user.username}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                {user.bio}
              </p>
            </Card>
          )}

          {/* Live Chat */}
          {activeStream && (
            <div className="h-[28rem]">
              <LiveChat
                streamId={activeStream.id}
                isLive={isLive}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
