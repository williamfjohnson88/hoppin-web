import React from "react";
import { cn } from "@/lib/utils";
import { AD_CONFIG } from "@/lib/ads/config";

export interface AdBannerProps {
  slot: string;
  format?: "horizontal" | "rectangle" | "leaderboard";
  className?: string;
}

const FORMAT_DIMENSIONS: Record<string, { width: number; height: number }> = {
  leaderboard: { width: 728, height: 90 },
  rectangle: { width: 300, height: 250 },
  horizontal: { width: 728, height: 90 },
};

export function AdBanner({
  slot,
  format = "horizontal",
  className,
}: AdBannerProps) {
  const dimensions = FORMAT_DIMENSIONS[format];

  if (AD_CONFIG.enabled && AD_CONFIG.publisherId) {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <ins
          className="adsbygoogle"
          style={{
            display: "inline-block",
            width: format === "horizontal" ? "100%" : dimensions.width,
            height: dimensions.height,
          }}
          data-ad-client={AD_CONFIG.publisherId}
          data-ad-slot={slot}
          data-ad-format={format === "horizontal" ? "auto" : undefined}
          data-full-width-responsive={
            format === "horizontal" ? "true" : undefined
          }
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-lg border border-dashed border-zinc-700 bg-zinc-900/50",
        className
      )}
      style={{
        width: format === "horizontal" ? "100%" : dimensions.width,
        height: dimensions.height,
        maxWidth: "100%",
      }}
    >
      <span className="text-xs text-zinc-600">Ad</span>
    </div>
  );
}
