"use client";

import React from "react";
import {
  Star,
  Music,
  Palette,
  Gamepad2,
  ChefHat,
  Dumbbell,
  Mic,
} from "lucide-react";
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

interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

interface CategoryTabsProps {
  categories: Category[];
  activeSlug: string | null;
  onSelect: (slug: string | null) => void;
  className?: string;
}

function CategoryTabs({
  categories,
  activeSlug,
  onSelect,
  className,
}: CategoryTabsProps) {
  return (
    <div
      className={cn(
        "flex gap-2 overflow-x-auto scrollbar-hide pb-px",
        className
      )}
    >
      {/* Featured tab (slug = null) */}
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          "flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
          activeSlug === null
            ? "border-b-2 border-hoppin-500 text-hoppin-500"
            : "text-zinc-500 hover:text-zinc-300"
        )}
      >
        <Star className="h-4 w-4" />
        Featured
      </button>

      {/* Category tabs */}
      {categories.map((category) => {
        const iconKey = CATEGORY_ICONS[category.slug];
        const IconComponent = iconKey ? ICON_MAP[iconKey] : undefined;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.slug)}
            className={cn(
              "flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
              activeSlug === category.slug
                ? "border-b-2 border-hoppin-500 text-hoppin-500"
                : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            {IconComponent && <IconComponent className="h-4 w-4" />}
            {category.name}
          </button>
        );
      })}
    </div>
  );
}

export { CategoryTabs };
export type { CategoryTabsProps, Category };
