"use client";

import React, { useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Shield, CheckCircle2 } from "lucide-react";

const REPORT_REASONS = [
  { value: "Spam", label: "Spam" },
  { value: "Harassment", label: "Harassment" },
  { value: "Inappropriate content", label: "Inappropriate content" },
  { value: "Impersonation", label: "Impersonation" },
  { value: "Other", label: "Other" },
] as const;

interface ReportDialogProps {
  targetType: string;
  targetId: string;
  targetName: string;
  trigger: ReactNode;
}

export function ReportDialog({
  targetType,
  targetId,
  targetName,
  trigger,
}: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function resetForm() {
    setReason("");
    setDetails("");
    setError("");
    setSubmitted(false);
    setLoading(false);
  }

  function handleOpen() {
    resetForm();
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!reason) {
      setError("Please select a reason for your report.");
      return;
    }

    if (details.length > 1000) {
      setError("Details must be 1000 characters or fewer.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetId,
          reason,
          details: details.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      setSubmitted(true);
      setLoading(false);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  const typeLabel =
    targetType === "user"
      ? "user"
      : targetType === "stream"
        ? "stream"
        : "message";

  return (
    <>
      <span onClick={handleOpen} className="cursor-pointer">
        {trigger}
      </span>

      <Dialog
        open={open}
        onClose={handleClose}
        title={submitted ? "Report Submitted" : `Report ${typeLabel}`}
        className="dark:border-zinc-700 dark:bg-zinc-900"
      >
        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="rounded-full bg-green-500/10 p-3">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">
                Thank you for your report
              </h3>
              <p className="mt-2 text-sm text-zinc-400">
                We take reports seriously and will review this {typeLabel} as soon
                as possible. You will not be notified of the outcome to protect
                privacy.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleClose}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Context */}
            <div className="flex items-start gap-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
              <div className="min-w-0">
                <p className="text-sm text-zinc-300">
                  You are reporting{" "}
                  <span className="font-semibold text-zinc-100">
                    {targetName}
                  </span>
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Reports are confidential. The reported party will not know who
                  filed the report.
                </p>
              </div>
            </div>

            {/* Reason select */}
            <div>
              <label
                htmlFor="report-reason"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Reason <span className="text-red-400">*</span>
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field w-full appearance-none bg-[length:16px_16px] bg-[right_0.75rem_center] bg-no-repeat pr-10 bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22none%22%20stroke%3D%22%2371717a%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m4%206%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')]"
              >
                <option value="" disabled>
                  Select a reason...
                </option>
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Details textarea */}
            <div>
              <label
                htmlFor="report-details"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Additional details{" "}
                <span className="text-zinc-500">(optional)</span>
              </label>
              <textarea
                id="report-details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Provide any additional context that may help our team review this report..."
                rows={4}
                maxLength={1000}
                className="input-field w-full resize-none"
              />
              <p className="mt-1 text-right text-xs text-zinc-500">
                {details.length}/1000
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="danger"
                size="sm"
                loading={loading}
                disabled={!reason}
              >
                Submit Report
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
