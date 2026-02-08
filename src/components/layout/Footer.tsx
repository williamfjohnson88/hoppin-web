import React from "react";
import Link from "next/link";

const platformLinks = [
  { label: "Home", href: "/" },
  { label: "Discover", href: "/#discover" },
  { label: "Categories", href: "/#categories" },
  { label: "Go Live", href: "/dashboard" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Contact", href: "/contact" },
];

function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Logo + tagline */}
          <div>
            <Link
              href="/"
              className="text-lg font-black tracking-tight text-hoppin-500"
            >
              HOPPIN
            </Link>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Discover live creators
            </p>
          </div>

          {/* Column 2: Platform */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Platform
            </h3>
            <ul className="mt-3 space-y-2">
              {platformLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-500 transition-colors hover:text-hoppin-500 dark:text-zinc-400 dark:hover:text-hoppin-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Company
            </h3>
            <ul className="mt-3 space-y-2">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-500 transition-colors hover:text-hoppin-500 dark:text-zinc-400 dark:hover:text-hoppin-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Community */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Community
            </h3>
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
              Join our growing community of live creators and viewers.
            </p>
            {/* Social links placeholder */}
            <div className="mt-4 flex gap-3">
              <span className="h-8 w-8 rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <span className="h-8 w-8 rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <span className="h-8 w-8 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
            &copy; {new Date().getFullYear()} Hoppin, Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
