"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { MessageSquare, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat } from "@/lib/hooks/useChat";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";

export interface LiveChatProps {
  streamId: string;
  isLive: boolean;
}

export function LiveChat({ streamId, isLive }: LiveChatProps) {
  const { messages, sendMessage, isConnected, isLoading } = useChat(streamId);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const prevMessageCountRef = useRef(0);

  // ── Auto-scroll logic ───────────────────────────────────────────────
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "instant",
    });
    setHasNewMessages(false);
  }, []);

  // Detect if user scrolled up
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    // If within 80px of bottom, re-enable auto-scroll
    const isNearBottom = distanceFromBottom < 80;
    setAutoScroll(isNearBottom);
    if (isNearBottom) {
      setHasNewMessages(false);
    }
  }, []);

  // Scroll on new messages (if autoScroll is on)
  useEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      if (autoScroll) {
        scrollToBottom();
      } else {
        setHasNewMessages(true);
      }
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length, autoScroll, scrollToBottom]);

  // Initial scroll to bottom
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      scrollToBottom(false);
    }
  }, [isLoading, scrollToBottom, messages.length]);

  // ── Not live state ──────────────────────────────────────────────────
  if (!isLive) {
    return (
      <div className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-3">
          <MessageSquare className="h-4 w-4 text-zinc-500" />
          <span className="text-sm font-medium text-zinc-300">Live Chat</span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center">
          <div className="rounded-full bg-zinc-800 p-3">
            <MessageSquare className="h-5 w-5 text-zinc-500" />
          </div>
          <p className="text-sm text-zinc-400">
            Chat is available when the stream is live
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-zinc-400" />
          <span className="text-sm font-medium text-zinc-200">Live Chat</span>
          {messages.length > 0 && (
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] tabular-nums text-zinc-400">
              {messages.length}
            </span>
          )}
        </div>

        {/* Connection status */}
        <div className="flex items-center gap-1.5">
          <div
            className={cn(
              "h-2 w-2 rounded-full transition-colors",
              isConnected ? "bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.4)]" : "bg-zinc-600"
            )}
          />
          <span
            className={cn(
              "text-[11px] transition-colors",
              isConnected ? "text-green-400" : "text-zinc-500"
            )}
          >
            {isConnected ? "Live" : "Offline"}
          </span>
        </div>
      </div>

      {/* ── Messages ─────────────────────────────────────────────────── */}
      <div className="relative flex-1" style={{ minHeight: 0 }}>
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto overscroll-contain py-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-700/50"
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <MessageSquare className="h-5 w-5 text-zinc-600" />
              <p className="text-xs text-zinc-500">
                No messages yet. Start the conversation!
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))
          )}
          <div ref={messagesEndRef} className="h-px" />
        </div>

        {/* New messages button */}
        {hasNewMessages && (
          <button
            onClick={() => {
              setAutoScroll(true);
              scrollToBottom();
            }}
            className={cn(
              "absolute bottom-2 left-1/2 -translate-x-1/2",
              "flex items-center gap-1 rounded-full",
              "bg-[#FF6B00] px-3 py-1.5 text-xs font-medium text-white",
              "shadow-lg shadow-[#FF6B00]/20",
              "transition-all hover:bg-[#FF6B00]/90",
              "animate-fade-in"
            )}
          >
            <ChevronDown className="h-3 w-3" />
            New messages
          </button>
        )}
      </div>

      {/* ── Input ────────────────────────────────────────────────────── */}
      <ChatInput
        onSend={sendMessage}
        disabled={!isLive}
        isConnected={isConnected}
      />
    </div>
  );
}
