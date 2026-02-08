"use client";

import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-zinc-950">
        <div className="mx-auto max-w-2xl px-4 py-8 md:py-12">
          {children}
        </div>
      </div>
    </AuthGuard>
  );
}
