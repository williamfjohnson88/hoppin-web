import React from "react";
import { cn } from "@/lib/utils";
import { AD_CONFIG } from "@/lib/ads/config";

export interface AdSidebarProps {
  slot: string;
  className?: string;
}

export function AdSidebar({ slot, className }: AdSidebarProps) {
  if (AD_CONFIG.enabled && AD_CONFIG.publisherId) {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <ins
          className="adsbygoogle"
          style={{ display: "inline-block", width: 300, height: 250 }}
          data-ad-client={AD_CONFIG.publisherId}
          data-ad-slot={slot}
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
      style={{ width: 300, height: 250, maxWidth: "100%" }}
    >
      <span className="text-xs text-zinc-600">Ad</span>
    </div>
  );
}
