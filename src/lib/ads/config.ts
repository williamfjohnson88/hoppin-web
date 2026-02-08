export const AD_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true",
  publisherId: process.env.NEXT_PUBLIC_ADSENSE_PUB_ID ?? "",
  slots: {
    headerLeaderboard: process.env.NEXT_PUBLIC_AD_SLOT_HEADER ?? "",
    sidebar: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR ?? "",
    inFeed: process.env.NEXT_PUBLIC_AD_SLOT_INFEED ?? "",
    streamPage: process.env.NEXT_PUBLIC_AD_SLOT_STREAM ?? "",
    creatorProfile: process.env.NEXT_PUBLIC_AD_SLOT_CREATOR ?? "",
  },
  inFeedInterval: 8,
} as const;

export type AdSlot = keyof typeof AD_CONFIG.slots;
