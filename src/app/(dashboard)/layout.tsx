"use client";

import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardNav } from "@/components/dashboard/DashboardNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requiredRole="CREATOR">
      <div className="flex min-h-screen bg-zinc-950">
        <DashboardNav />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
      </div>
    </AuthGuard>
  );
}
