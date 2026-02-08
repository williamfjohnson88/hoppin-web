"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";

export interface ChatInputProps {
  onSend: (content: string) => Promise<{ error?: string }>;
  disabled?: boolean;
  isConnected: boolean;
}

const MAX_LENGTH = 500;
const RATE_LIMIT_DISPLAY_MS = 3000;

export function ChatInput({
  onSend,
  disabled = false,
  isConnected,
}: ChatInputProps) {
  const { data: session, status } = useSession();
  const [value, setValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const rateLimitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isAuthenticated = status === "authenticated" && !!session?.user;
  const isDisabled = disabled || !isConnected || !isAuthenticated || isSending;

  const placeholder = !isAuthenticated
    ? "Sign in to chat"
    : !isConnected
      ? "Chat unavailable"
      : rateLimited
        ? "Slow down! Try again in a moment..."
        : "Send a message...";

  // Clear rate limit timer on unmount
  useEffect(() => {
    return () => {
      if (rateLimitTimerRef.current) {
        clearTimeout(rateLimitTimerRef.current);
      }
    };
  }, []);

  const handleSend = useCallback(async () => {
    const trimmed = value.trim();
    if (!trimmed || isDisabled) return;

    setIsSending(true);
    setValue("");

    const result = await onSend(trimmed);

    if (result.error) {
      // Check for rate limit (429)
      if (result.error.includes("Rate limited") || result.error.includes("Slow down")) {
        setRateLimited(true);
        if (rateLimitTimerRef.current) {
          clearTimeout(rateLimitTimerRef.current);
        }
        rateLimitTimerRef.current = setTimeout(() => {
          setRateLimited(false);
        }, RATE_LIMIT_DISPLAY_MS);
      } else {
        // Restore the text on other errors
        setValue(trimmed);
      }
    }

    setIsSending(false);
    inputRef.current?.focus();
  }, [value, isDisabled, onSend]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      handleSend();
    },
    [handleSend]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const charCount = value.length;
  const showCharCount = charCount > 400;

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-zinc-800/80 p-3"
    >
      {/* Rate limit feedback */}
      {rateLimited && (
        <div className="mb-2 rounded-md bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400">
          Slow down! You&apos;re sending messages too fast.
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value.slice(0, MAX_LENGTH))}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isDisabled && !rateLimited}
            maxLength={MAX_LENGTH}
            autoComplete="off"
            className={cn(
              "w-full rounded-lg border bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100 outline-none transition-all",
              "placeholder:text-zinc-500",
              "focus:border-[#FF6B00]/60 focus:ring-1 focus:ring-[#FF6B00]/20",
              "disabled:cursor-not-allowed disabled:opacity-40",
              rateLimited
                ? "border-amber-500/40"
                : "border-zinc-700/60"
            )}
          />
          {/* Character counter */}
          {showCharCount && (
            <span
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 text-[10px] tabular-nums select-none",
                charCount >= MAX_LENGTH ? "text-red-400" : "text-zinc-500"
              )}
            >
              {charCount}/{MAX_LENGTH}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={isDisabled || !value.trim() || rateLimited}
          className={cn(
            "shrink-0 rounded-lg p-2 transition-all",
            "text-zinc-500 hover:bg-zinc-800 hover:text-[#FF6B00]",
            "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-500",
            isSending && "animate-pulse"
          )}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
