"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  Upload,
  ImagePlus,
  Loader2,
  AlertCircle,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ThumbnailUploadProps {
  currentThumbnail?: string;
  onUpload: (url: string) => void;
}

export function ThumbnailUpload({
  currentThumbnail,
  onUpload,
}: ThumbnailUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const MAX_SIZE_MB = 10;
  const displayImage = preview || currentThumbnail;

  const resetState = useCallback(() => {
    setError(null);
    setSuccess(false);
    setProgress(0);
  }, []);

  const simulateProgress = useCallback(() => {
    // Simulate upload progress feel (actual progress is not available via fetch)
    setProgress(0);
    const steps = [10, 25, 40, 55, 70, 80, 88, 92];
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < steps.length) {
        setProgress(steps[idx]);
        idx++;
      } else {
        clearInterval(interval);
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      resetState();

      // Client-side validations
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file.");
        return;
      }

      const sizeMB = file.size / (1024 * 1024);
      if (sizeMB > MAX_SIZE_MB) {
        setError(`File too large. Maximum ${MAX_SIZE_MB}MB allowed.`);
        return;
      }

      // Show local preview immediately
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      setUploading(true);

      const stopProgress = simulateProgress();

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "thumbnail");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Upload failed.");
        }

        const data: { url: string; id: string } = await res.json();
        setProgress(100);
        setSuccess(true);
        onUpload(data.url);

        setTimeout(() => setSuccess(false), 2500);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Upload failed. Please try again."
        );
        setPreview(null);
        URL.revokeObjectURL(objectUrl);
      } finally {
        stopProgress();
        setUploading(false);
      }
    },
    [onUpload, resetState, simulateProgress]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const clearPreview = useCallback(() => {
    if (preview) {
      URL.revokeObjectURL(preview);
      setPreview(null);
    }
    resetState();
  }, [preview, resetState]);

  return (
    <div className="w-full space-y-3">
      {/* 16:9 drop zone */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        disabled={uploading}
        className={cn(
          "group relative w-full overflow-hidden rounded-xl",
          "aspect-video cursor-pointer",
          "transition-all duration-300 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900",
          !displayImage && "border-2 border-dashed",
          !displayImage && !dragOver && "border-zinc-600 hover:border-[#FF6B00]/50",
          dragOver && "border-[#FF6B00] bg-[#FF6B00]/5 scale-[1.01]",
          uploading && "pointer-events-none"
        )}
        aria-label="Upload thumbnail"
      >
        {displayImage ? (
          <>
            {/* Thumbnail preview */}
            <img
              src={displayImage}
              alt="Thumbnail preview"
              className={cn(
                "h-full w-full object-cover",
                "transition-all duration-300",
                uploading && "opacity-40 blur-[2px]"
              )}
            />

            {/* Hover overlay for existing image */}
            <div
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-center gap-2",
                "bg-black/0 transition-all duration-300",
                "group-hover:bg-black/60",
                uploading && "bg-black/60"
              )}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                  <span className="text-sm font-medium text-white">
                    Uploading...
                  </span>
                  {/* Progress bar */}
                  <div className="h-1 w-40 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#FF6B00] transition-all duration-300 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : success ? (
                <div className="flex items-center gap-2 rounded-full bg-green-500/90 px-4 py-2">
                  <Check className="h-4 w-4 text-white" />
                  <span className="text-sm font-medium text-white">Uploaded</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF6B00]/90">
                    <ImagePlus className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-white">
                    Change thumbnail
                  </span>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Empty state placeholder */
          <div
            className={cn(
              "flex h-full w-full flex-col items-center justify-center gap-3 bg-zinc-800/40",
              "transition-all duration-300",
              "group-hover:bg-zinc-800/70"
            )}
          >
            <div
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-2xl",
                "bg-zinc-700/50 transition-all duration-300",
                "group-hover:bg-[#FF6B00]/10 group-hover:scale-110",
                dragOver && "bg-[#FF6B00]/10 scale-110"
              )}
            >
              <Upload
                className={cn(
                  "h-6 w-6 text-zinc-400 transition-colors duration-300",
                  "group-hover:text-[#FF6B00]",
                  dragOver && "text-[#FF6B00]"
                )}
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-300">
                {dragOver ? "Drop image here" : "Upload stream thumbnail"}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Drag & drop or click to browse
              </p>
            </div>
          </div>
        )}

        {/* Drag overlay pulse ring */}
        {dragOver && (
          <div className="pointer-events-none absolute inset-0 animate-pulse rounded-xl ring-2 ring-inset ring-[#FF6B00]/40" />
        )}
      </button>

      {/* Bottom info bar */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500">
          16:9 recommended &middot; Max {MAX_SIZE_MB}MB &middot; JPG, PNG, WebP,
          GIF
        </p>
        {preview && !uploading && (
          <button
            type="button"
            onClick={clearPreview}
            className="flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-red-400"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400 animate-fadeIn">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  );
}
