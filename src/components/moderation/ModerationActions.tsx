"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import {
  Eye,
  CheckCircle2,
  XCircle,
  Ban,
  MoreHorizontal,
} from "lucide-react";

interface ModerationActionsProps {
  reportId: string;
  currentStatus: string;
  targetType: string;
  targetId: string;
}

export function ModerationActions({
  reportId,
  currentStatus,
  targetType,
  targetId,
}: ModerationActionsProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banReason, setBanReason] = useState("");
  const [banLoading, setBanLoading] = useState(false);
  const [banError, setBanError] = useState("");
  const [banTargetUsername, setBanTargetUsername] = useState<string | null>(null);

  async function updateStatus(status: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        router.refresh();
      }
    } catch {
      // Silently fail, page will still be in old state
    } finally {
      setLoading(false);
      setMenuOpen(false);
    }
  }

  async function fetchBanTarget() {
    // For user reports, targetId is the user ID
    // For stream/message reports, we need to resolve the owner
    try {
      const res = await fetch(`/api/reports/${reportId}`);
      if (!res.ok) return null;

      const data = await res.json();
      if (!data.target) return null;

      if (targetType === "user") {
        return data.target.username as string;
      } else if (targetType === "stream" || targetType === "message") {
        return data.target.user?.username as string;
      }
    } catch {
      return null;
    }
    return null;
  }

  async function handleBanClick() {
    setMenuOpen(false);
    setBanError("");
    setBanReason("");
    setBanLoading(false);

    // Resolve the username
    const username = await fetchBanTarget();
    if (!username) {
      setBanError("Could not resolve the user to ban.");
      setBanDialogOpen(true);
      return;
    }

    setBanTargetUsername(username);
    setBanDialogOpen(true);
  }

  async function handleBanSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBanError("");

    if (!banReason.trim()) {
      setBanError("Please provide a reason for the ban.");
      return;
    }

    if (!banTargetUsername) {
      setBanError("No target user found.");
      return;
    }

    setBanLoading(true);

    try {
      const res = await fetch(`/api/users/${banTargetUsername}/ban`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: banReason.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setBanError(data.error || "Failed to ban user.");
        setBanLoading(false);
        return;
      }

      // Also resolve the report
      await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "RESOLVED" }),
      });

      setBanDialogOpen(false);
      router.refresh();
    } catch {
      setBanError("Network error. Please try again.");
    } finally {
      setBanLoading(false);
    }
  }

  return (
    <>
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          disabled={loading}
          className="inline-flex items-center rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
          aria-label="Report actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

        {menuOpen && (
          <>
            {/* Backdrop to close menu */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />

            <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border border-zinc-700 bg-zinc-900 py-1 shadow-xl">
              {currentStatus === "PENDING" && (
                <button
                  type="button"
                  onClick={() => updateStatus("REVIEWED")}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
                >
                  <Eye className="h-4 w-4 text-blue-400" />
                  Mark as Reviewed
                </button>
              )}

              {(currentStatus === "PENDING" || currentStatus === "REVIEWED") && (
                <>
                  <button
                    type="button"
                    onClick={() => updateStatus("RESOLVED")}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
                  >
                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                    Resolve
                  </button>

                  <button
                    type="button"
                    onClick={() => updateStatus("DISMISSED")}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
                  >
                    <XCircle className="h-4 w-4 text-zinc-400" />
                    Dismiss
                  </button>
                </>
              )}

              <div className="my-1 border-t border-zinc-800" />

              <button
                type="button"
                onClick={handleBanClick}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10"
              >
                <Ban className="h-4 w-4" />
                Ban User
              </button>
            </div>
          </>
        )}
      </div>

      {/* Ban confirmation dialog */}
      <Dialog
        open={banDialogOpen}
        onClose={() => setBanDialogOpen(false)}
        title="Ban User"
        className="dark:border-zinc-700 dark:bg-zinc-900"
      >
        <form onSubmit={handleBanSubmit} className="space-y-4">
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3">
            <p className="text-sm text-red-300">
              You are about to ban{" "}
              <span className="font-semibold text-red-200">
                @{banTargetUsername || "unknown"}
              </span>
              . This will immediately end all their active streams and prevent
              them from using the platform.
            </p>
          </div>

          <div>
            <label
              htmlFor="ban-reason"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Ban reason <span className="text-red-400">*</span>
            </label>
            <textarea
              id="ban-reason"
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              placeholder="Explain why this user is being banned..."
              rows={3}
              className="input-field w-full resize-none"
            />
          </div>

          {banError && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2">
              <p className="text-sm text-red-400">{banError}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setBanDialogOpen(false)}
              disabled={banLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              loading={banLoading}
              disabled={!banReason.trim()}
            >
              Confirm Ban
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
