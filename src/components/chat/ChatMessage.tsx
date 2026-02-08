"use client";

import React from "react";
import type { ChatMessageData } from "@/lib/hooks/useChat";

export interface ChatMessageProps {
  message: ChatMessageData;
}

// ── Hash-based username color ───────────────────────────────────────────
const USERNAME_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
  "#FFEAA7",
  "#DDA0DD",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E9",
  "#FF6B00",
  "#73C6B6",
  "#F1948A",
  "#82E0AA",
  "#AED6F1",
  "#F0B27A",
];

function getUsernameColor(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return USERNAME_COLORS[Math.abs(hash) % USERNAME_COLORS.length];
}

// ── Component ───────────────────────────────────────────────────────────
export function ChatMessage({ message }: ChatMessageProps) {
  const displayName =
    message.user.displayName || message.user.username || "Anonymous";
  const usernameStr = message.user.username || message.user.id;
  const nameColor = getUsernameColor(usernameStr);

  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="group flex items-start gap-2 px-3 py-1 transition-colors hover:bg-white/[0.03] animate-chat-in"
      title={formattedTime}
    >
      {/* Avatar */}
      <div className="mt-0.5 h-5 w-5 shrink-0 overflow-hidden rounded-full bg-zinc-800">
        {message.user.image ? (
          <img
            src={message.user.image}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-[9px] font-bold text-white"
            style={{ backgroundColor: nameColor }}
          >
            {displayName[0].toUpperCase()}
          </div>
        )}
      </div>

      {/* Content */}
      <p className="min-w-0 text-[13px] leading-5">
        <span className="font-semibold" style={{ color: nameColor }}>
          {displayName}
        </span>
        <span className="text-zinc-600">{": "}</span>
        <span className="break-words text-zinc-300">{message.content}</span>
      </p>

      {/* Timestamp on hover */}
      <span className="ml-auto shrink-0 text-[10px] text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100 select-none">
        {formattedTime}
      </span>
    </div>
  );
}
