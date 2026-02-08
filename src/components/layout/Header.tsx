"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/lib/constants";
import { useUIStore } from "@/lib/stores/uiStore";
import { Button } from "@/components/ui/Button";
import { MobileNav } from "@/components/layout/MobileNav";
import { SearchDialog } from "@/components/layout/SearchDialog";
import { NotificationBell } from "@/components/notification/NotificationBell";

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const toggleSearch = useUIStore((s) => s.toggleSearch);
  const toggleMobileMenu = useUIStore((s) => s.toggleMobileMenu);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 4);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-zinc-900/95 backdrop-blur transition-shadow",
          scrolled && "shadow-sm shadow-zinc-200/50 dark:shadow-zinc-800/50"
        )}
      >
        <div className="mx-auto flex h-16 max-w-8xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Logo */}
          <Link
            href="/"
            className="text-xl font-black tracking-tight text-hoppin-500"
          >
            HOPPIN
          </Link>

          {/* Center: Nav links (desktop) */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Search button */}
            <button
              type="button"
              onClick={toggleSearch}
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 focus-ring"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Notifications bell (auth-gated internally) */}
            <NotificationBell />

            {/* Following link (desktop) */}
            <Link
              href="/following"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 md:inline-flex"
            >
              Following (0)
            </Link>

            {/* Go Live button (desktop) */}
            <Button
              variant="primary"
              size="sm"
              href="/dashboard"
              className="hidden md:inline-flex"
            >
              Go Live
            </Button>

            {/* Sign Up button (desktop) */}
            <Button
              variant="primary"
              size="sm"
              href="/auth/signin"
              className="hidden md:inline-flex"
            >
              Sign Up
            </Button>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={toggleMobileMenu}
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 focus-ring md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav drawer */}
      <MobileNav />

      {/* Global search dialog */}
      <SearchDialog />
    </>
  );
}

export { Header };
