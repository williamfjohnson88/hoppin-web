import React from "react";
import { Twitter, Instagram, Youtube, Music2, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SocialLinksProps {
  links: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    website?: string;
  };
  className?: string;
}

const socialConfig = [
  { key: "twitter" as const, icon: Twitter, label: "Twitter" },
  { key: "instagram" as const, icon: Instagram, label: "Instagram" },
  { key: "youtube" as const, icon: Youtube, label: "YouTube" },
  { key: "tiktok" as const, icon: Music2, label: "TikTok" },
  { key: "website" as const, icon: Globe, label: "Website" },
];

function SocialLinks({ links, className }: SocialLinksProps) {
  const activeLinks = socialConfig.filter(({ key }) => links[key]);

  if (activeLinks.length === 0) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {activeLinks.map(({ key, icon: Icon, label }) => (
        <a
          key={key}
          href={links[key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="inline-flex items-center justify-center rounded-md p-2 text-zinc-400 transition-colors hover:text-hoppin-500"
        >
          <Icon className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
}

export { SocialLinks };
