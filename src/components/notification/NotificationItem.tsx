"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Bell, Radio, UserPlus, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotificationData {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  createdAt: string;
}

interface NotificationItemProps {
  notification: NotificationData;
  onMarkRead: (id: string) => void;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  follow: UserPlus,
  stream_live: Radio,
  system: Info,
  mention: Bell,
};

const TYPE_ICON_COLORS: Record<string, string> = {
  follow: "text-hoppin-500",
  stream_live: "text-red-500",
  system: "text-blue-500",
  mention: "text-purple-500",
};

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay === 1) return "yesterday";
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const router = useRouter();
  const Icon = TYPE_ICONS[notification.type] ?? Bell;
  const iconColor = TYPE_ICON_COLORS[notification.type] ?? "text-zinc-400";

  function handleClick() {
    if (!notification.read) {
      onMarkRead(notification.id);
    }
    if (notification.link) {
      router.push(notification.link);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
        "hover:bg-zinc-800/50",
        !notification.read && "bg-zinc-800/30"
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          "bg-zinc-800"
        )}
      >
        <Icon className={cn("h-4 w-4", iconColor)} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-sm leading-snug",
            notification.read
              ? "text-zinc-400"
              : "font-medium text-zinc-100"
          )}
        >
          {notification.title}
        </p>
        {notification.body && (
          <p className="mt-0.5 text-xs text-zinc-500 line-clamp-2">
            {notification.body}
          </p>
        )}
        <p className="mt-1 text-xs text-zinc-600">
          {formatTimeAgo(notification.createdAt)}
        </p>
      </div>

      {/* Unread dot */}
      {!notification.read && (
        <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-hoppin-500" />
      )}
    </button>
  );
}

export { NotificationItem, formatTimeAgo };
