import React from "react";
import { Radio, Eye, Users, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatNumber } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatsData {
  totalStreams: number;
  totalViews: number;
  totalFollowers: number;
  avgViewers: number;
}

interface StatCardProps {
  icon: LucideIcon;
  value: number;
  label: string;
}

function StatCard({ icon: Icon, value, label }: StatCardProps) {
  return (
    <Card className="flex items-center gap-4">
      <div className="rounded-lg bg-[#FF6B00]/10 p-3">
        <Icon className="h-5 w-5 text-[#FF6B00]" />
      </div>
      <div>
        <p className="text-2xl font-bold text-zinc-50">
          {formatNumber(value)}
        </p>
        <p className="text-sm text-zinc-400">{label}</p>
      </div>
    </Card>
  );
}

export interface AnalyticsOverviewProps {
  stats: StatsData;
}

export function AnalyticsOverview({ stats }: AnalyticsOverviewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={Radio} value={stats.totalStreams} label="Total Streams" />
      <StatCard icon={Eye} value={stats.totalViews} label="Total Views" />
      <StatCard
        icon={Users}
        value={stats.totalFollowers}
        label="Followers"
      />
      <StatCard
        icon={TrendingUp}
        value={stats.avgViewers}
        label="Avg Viewers"
      />
    </div>
  );
}
