"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { getInitials } from "@/lib/utils";
import {
  LayoutDashboard,
  Settings,
  Heart,
  LogOut,
} from "lucide-react";

export function AuthButton() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // Loading state
  if (status === "loading") {
    return <Skeleton variant="circular" width={40} height={40} />;
  }

  // Unauthenticated state
  if (status === "unauthenticated" || !session?.user) {
    return (
      <Button variant="primary" size="sm" href="/auth/signin">
        Sign Up
      </Button>
    );
  }

  // Authenticated state
  const user = session.user;
  const displayName = user.name ?? user.username ?? "User";
  const username = user.username ?? user.email?.split("@")[0] ?? "user";
  const showDashboard = user.role === "CREATOR" || user.role === "ADMIN";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="focus-ring rounded-full"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="User menu"
      >
        <Avatar
          src={user.image}
          alt={displayName}
          fallback={displayName}
          size="sm"
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900 z-50 animate-slideDown">
          {/* User info */}
          <div className="px-4 py-3">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {displayName}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              @{username}
            </p>
          </div>

          {/* Divider */}
          <div className="divider" />

          {/* Menu items */}
          <div className="py-1">
            {showDashboard && (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            )}
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Link>
            <Link
              href="/following"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
            >
              <Heart className="h-4 w-4" />
              Following
            </Link>
          </div>

          {/* Divider */}
          <div className="divider" />

          {/* Sign out */}
          <div className="py-1">
            <button
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
