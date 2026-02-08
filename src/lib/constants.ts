export const APP_NAME = "Hoppin";

export const APP_DESCRIPTION =
  "Discover live creators — music, art, gaming, cooking, fitness, and more.";

export const APP_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export const REGIONS = [
  { value: "NA", label: "North America" },
  { value: "EU", label: "Europe" },
  { value: "ASIA", label: "Asia" },
  { value: "OTHER", label: "Other" },
] as const;

export const STREAM_SIZES = [
  { value: "small", label: "Intimate", description: "Under 100 viewers" },
  {
    value: "medium",
    label: "Mid-Sized",
    description: "100 — 1,000 viewers",
  },
  {
    value: "large",
    label: "High-Traffic",
    description: "1,000+ viewers",
  },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Discover", href: "/#discover" },
  { label: "Categories", href: "/#categories" },
] as const;

export const CATEGORY_ICONS: Record<string, string> = {
  music: "music",
  art: "palette",
  gaming: "gamepad-2",
  cooking: "chef-hat",
  fitness: "dumbbell",
  talk: "mic",
};
