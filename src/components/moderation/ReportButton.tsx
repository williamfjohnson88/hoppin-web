"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { Flag } from "lucide-react";
import { ReportDialog } from "@/components/moderation/ReportDialog";

interface ReportButtonProps {
  targetType: string;
  targetId: string;
  targetName: string;
}

export function ReportButton({
  targetType,
  targetId,
  targetName,
}: ReportButtonProps) {
  const { data: session } = useSession();

  // Only visible to authenticated users
  if (!session?.user) {
    return null;
  }

  return (
    <ReportDialog
      targetType={targetType}
      targetId={targetId}
      targetName={targetName}
      trigger={
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-600 focus:ring-offset-1 focus:ring-offset-zinc-950"
          aria-label={`Report ${targetName}`}
          title="Report"
        >
          <Flag className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Report</span>
        </button>
      }
    />
  );
}
