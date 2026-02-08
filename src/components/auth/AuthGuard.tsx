"use client";

import React, { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requiredRole?: "CREATOR" | "ADMIN";
}

function DefaultSpinner() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#FF6B00]" />
    </div>
  );
}

export function AuthGuard({ children, fallback, requiredRole }: AuthGuardProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  // Loading
  if (status === "loading") {
    return <>{fallback ?? <DefaultSpinner />}</>;
  }

  // Unauthenticated (will redirect via useEffect)
  if (status === "unauthenticated" || !session?.user) {
    return <>{fallback ?? <DefaultSpinner />}</>;
  }

  // Role check
  if (requiredRole) {
    const userRole = session.user.role;

    // ADMIN can access everything
    if (requiredRole === "CREATOR" && userRole !== "CREATOR" && userRole !== "ADMIN") {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
          <div className="rounded-full bg-red-500/10 p-3">
            <svg
              className="h-6 w-6 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
            </svg>
          </div>
          <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Access Denied
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            You need creator access to view this page.
          </p>
        </div>
      );
    }

    if (requiredRole === "ADMIN" && userRole !== "ADMIN") {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
          <div className="rounded-full bg-red-500/10 p-3">
            <svg
              className="h-6 w-6 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
            </svg>
          </div>
          <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Access Denied
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            You need admin access to view this page.
          </p>
        </div>
      );
    }
  }

  return <>{children}</>;
}
