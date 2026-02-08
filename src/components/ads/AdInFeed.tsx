import React from "react";
import { cn } from "@/lib/utils";
import { AD_CONFIG } from "@/lib/ads/config";

export interface AdInFeedProps {
  slot: string;
  className?: string;
}

export function AdInFeed({ slot, className }: AdInFeedProps) {
  if (AD_CONFIG.enabled && AD_CONFIG.publisherId) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900",
          className
        )}
      >
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={AD_CONFIG.publisherId}
          data-ad-slot={slot}
          data-ad-format="fluid"
          data-ad-layout-key="-6t+ed+2i-1n-4w"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex aspect-video items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50",
        className
      )}
    >
      <span className="text-xs text-zinc-600">Ad</span>
    </div>
  );
}
