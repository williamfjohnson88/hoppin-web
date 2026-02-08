import React from "react";
import Link from "next/link";
import { Radio } from "lucide-react";

export const dynamic = "force-dynamic";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AnalyticsOverview } from "@/components/dashboard/AnalyticsOverview";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin");

  const [streams, followerCount] = await Promise.all([
    prisma.stream.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.follow.count({
      where: { followingId: user.id },
    }),
  ]);

  const totalStreams = streams.length;
  const totalViews = streams.reduce((sum, s) => sum + s.peakViewers, 0);
  const avgViewers =
    totalStreams > 0 ? Math.round(totalViews / totalStreams) : 0;

  const stats = {
    totalStreams,
    totalViews,
    totalFollowers: followerCount,
    avgViewers,
  };

  return (
    <div>
      <SectionHeader title="Dashboard" subtitle="Manage your streams and track performance" />

      <AnalyticsOverview stats={stats} />

      <div className="mt-8">
        <h3 className="mb-4 text-lg font-semibold text-zinc-50">
          Your Recent Streams
        </h3>

        {streams.length === 0 ? (
          <EmptyState
            icon={Radio}
            title="No streams yet"
            description="Start your first stream to see it here."
            action={
              <Button href="/dashboard/stream">Go Live</Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {streams.map((stream) => (
              <Card key={stream.id} hover className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-zinc-100">
                      {stream.title}
                    </p>
                    {stream.isLive && <Badge variant="live">Live</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">
                    {stream.startedAt
                      ? formatDate(stream.startedAt.toISOString())
                      : formatDate(stream.createdAt.toISOString())}
                    {" \u00B7 "}
                    {stream.peakViewers} peak viewers
                  </p>
                </div>
                <Link
                  href={`/stream/${stream.id}`}
                  className="ml-4 text-sm font-medium text-[#FF6B00] hover:underline"
                >
                  View
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
