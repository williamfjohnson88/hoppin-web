"use client";

import React, { useState, useCallback } from "react";
import { Eye, EyeOff, Copy, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export interface StreamKeyManagerProps {
  streamKey: string;
  onRegenerate: () => Promise<void>;
}

export function StreamKeyManager({
  streamKey,
  onRegenerate,
}: StreamKeyManagerProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const maskedKey =
    streamKey.length > 8
      ? streamKey.slice(0, 8) + "*".repeat(Math.min(streamKey.length - 8, 20))
      : streamKey;

  const displayKey = revealed ? streamKey : maskedKey;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(streamKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for environments without clipboard API
    }
  }, [streamKey]);

  const handleRegenerate = useCallback(async () => {
    setRegenerating(true);
    try {
      await onRegenerate();
    } finally {
      setRegenerating(false);
      setConfirmOpen(false);
    }
  }, [onRegenerate]);

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-300">
        Stream Key
      </label>

      <div className="flex items-center gap-2">
        <div className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5">
          <code className="text-sm text-zinc-300 font-mono">
            {displayKey}
          </code>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setRevealed((v) => !v)}
          aria-label={revealed ? "Hide stream key" : "Show stream key"}
        >
          {revealed ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          aria-label="Copy stream key"
        >
          <Copy className="h-4 w-4" />
          {copied ? "Copied" : "Copy"}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setConfirmOpen(true)}
          aria-label="Regenerate stream key"
        >
          <RefreshCw className="h-4 w-4" />
          Regenerate
        </Button>
      </div>

      <div className="flex items-center gap-2 text-xs text-amber-400">
        <AlertTriangle className="h-3.5 w-3.5" />
        <span>Never share your stream key. Anyone with it can stream to your channel.</span>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Regenerate Stream Key?"
      >
        <p className="mb-4 text-sm text-zinc-400">
          This will invalidate your current stream key. You will need to update
          your streaming software with the new key.
        </p>
        <div className="flex justify-end gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={regenerating}
            onClick={handleRegenerate}
          >
            Regenerate
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
