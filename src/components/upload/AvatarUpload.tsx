"use client";

import React, { useState, useRef, useCallback } from "react";
import { Camera, Loader2, AlertCircle, Check, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface AvatarUploadProps {
  currentImage?: string;
  onUpload: (url: string) => void;
}

export function AvatarUpload({ currentImage, onUpload }: AvatarUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const MAX_SIZE_MB = 5;
  const displayImage = preview || currentImage;

  const resetState = useCallback(() => {
    setError(null);
    setSuccess(false);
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

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "avatar");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Upload failed.");
        }

        const data: { url: string; id: string } = await res.json();
        setSuccess(true);
        onUpload(data.url);

        // Clear success indicator after a moment
        setTimeout(() => setSuccess(false), 2500);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
        // Revert preview on error
        setPreview(null);
        URL.revokeObjectURL(objectUrl);
      } finally {
        setUploading(false);
      }
    },
    [onUpload, resetState]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      // Reset input so the same file can be selected again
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

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Avatar circle with overlay */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        disabled={uploading}
        className={cn(
          "group relative h-28 w-28 shrink-0 cursor-pointer rounded-full",
          "transition-all duration-300 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900",
          dragOver && "scale-105 ring-2 ring-[#FF6B00]",
          uploading && "pointer-events-none"
        )}
        aria-label="Upload avatar"
      >
        {/* Image or placeholder */}
        {displayImage ? (
          <img
            src={displayImage}
            alt="Avatar"
            className={cn(
              "h-full w-full rounded-full border-2 border-zinc-700 object-cover",
              "transition-all duration-300",
              uploading && "opacity-50 blur-[1px]"
            )}
          />
        ) : (
          <div
            className={cn(
              "flex h-full w-full items-center justify-center rounded-full",
              "border-2 border-dashed border-zinc-600 bg-zinc-800/60",
              "transition-all duration-300",
              "group-hover:border-[#FF6B00]/50 group-hover:bg-zinc-800"
            )}
          >
            <User className="h-10 w-10 text-zinc-500 transition-colors group-hover:text-zinc-400" />
          </div>
        )}

        {/* Hover overlay */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-full",
            "bg-black/0 transition-all duration-300",
            "group-hover:bg-black/50",
            uploading && "bg-black/50"
          )}
        >
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin text-white" />
          ) : success ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500/90">
              <Check className="h-5 w-5 text-white" />
            </div>
          ) : (
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full",
                "bg-[#FF6B00]/90 opacity-0 transition-all duration-300",
                "group-hover:opacity-100 group-hover:scale-100 scale-75"
              )}
            >
              <Camera className="h-4.5 w-4.5 text-white" />
            </div>
          )}
        </div>

        {/* Animated ring on drag */}
        {dragOver && (
          <div className="absolute -inset-1 animate-pulse rounded-full border-2 border-[#FF6B00]" />
        )}
      </button>

      {/* Label and size hint */}
      <div className="text-center">
        <p className="text-sm font-medium text-zinc-300">
          {uploading ? "Uploading..." : "Profile Picture"}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">
          Max {MAX_SIZE_MB}MB &middot; JPG, PNG, WebP, GIF
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-400 animate-fadeIn">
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
