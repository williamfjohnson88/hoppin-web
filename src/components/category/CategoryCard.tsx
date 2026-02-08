import React from "react";
import Link from "next/link";
import {
  Music,
  Palette,
  Gamepad2,
  ChefHat,
  Dumbbell,
  Mic,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { CATEGORY_ICONS } from "@/lib/constants";
import type { LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  music: Music,
  palette: Palette,
  "gamepad-2": Gamepad2,
  "chef-hat": ChefHat,
  dumbbell: Dumbbell,
  mic: Mic,
};

interface CategoryData {
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  streamCount?: number;
}

interface CategoryCardProps {
  category: CategoryData;
  className?: string;
}

function CategoryCard({ category, className }: CategoryCardProps) {
  const iconKey = CATEGORY_ICONS[category.slug];
  const IconComponent = iconKey ? ICON_MAP[iconKey] : undefined;

  return (
    <Link href={`/category/${category.slug}`} className="block">
      <Card hover className={cn("group", className)}>
        <div className="flex flex-col items-start gap-3">
          {/* Icon circle */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-hoppin-500/10">
            {IconComponent ? (
              <IconComponent className="h-5 w-5 text-hoppin-500" />
            ) : (
              <span className="text-sm font-bold text-hoppin-500">
                {category.name.charAt(0)}
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="text-base font-bold text-zinc-100">
            {category.name}
          </h3>

          {/* Description */}
          {category.description && (
            <p className="text-sm text-zinc-400 line-clamp-2">
              {category.description}
            </p>
          )}

          {/* Stream count */}
          {category.streamCount !== undefined && (
            <p className="text-xs text-zinc-500">
              {category.streamCount} {category.streamCount === 1 ? "stream" : "streams"} live
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}

export { CategoryCard };
export type { CategoryCardProps, CategoryData };
