"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { MonitorOff, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { LiveIndicator } from "@/components/stream/LiveIndicator";
import { ViewerCount } from "@/components/stream/ViewerCount";

// ── Types ─────────────────────────────────────────────────────────────

export interface StreamPlayerProps {
  /** Mux playback ID -- preferred for live streams */
  playbackId?: string | null;
  /** Direct HLS playback URL (non-Mux fallback) */
  playbackUrl?: string | null;
  /** Thumbnail shown when offline or as a poster */
  thumbnailUrl?: string | null;
  /** Whether the stream is currently broadcasting */
  isLive: boolean;
  /** Creator username for display */
  username: string;
  /** Live viewer count */
  viewerCount?: number;
  /** Extra wrapper classes */
  className?: string;
}

// ── Skeleton ──────────────────────────────────────────────────────────

function PlayerSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 animate-ping rounded-full bg-hoppin-500/20" />
          <div className="absolute inset-2 animate-pulse rounded-full bg-hoppin-500/40" />
          <div className="absolute inset-4 rounded-full bg-hoppin-500" />
        </div>
        <span className="text-xs font-medium text-zinc-400">Loading stream...</span>
      </div>
    </div>
  );
}

// ── Offline state ─────────────────────────────────────────────────────

function OfflineState({
  thumbnailUrl,
  username,
}: {
  thumbnailUrl?: string | null;
  username: string;
}) {
  return (
    <>
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={`${username}'s last stream`}
          className="absolute inset-0 h-full w-full object-cover opacity-30 blur-sm"
        />
      ) : null}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/60 to-black/40" />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <div className="rounded-full bg-zinc-800/80 p-5 ring-1 ring-zinc-700/50 backdrop-blur-sm">
          <MonitorOff className="h-8 w-8 text-zinc-400" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-zinc-200">Stream is offline</p>
          <p className="mt-1 text-xs text-zinc-500">
            {username} is not currently broadcasting
          </p>
        </div>
      </div>
    </>
  );
}

// ── HLS Player (non-Mux) ─────────────────────────────────────────────

function HlsPlayer({
  src,
  poster,
  onReady,
}: {
  src: string;
  poster?: string;
  onReady: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<{ destroy: () => void } | null>(null);

  useEffect(() => {
    let destroyed = false;

    async function init() {
      const video = videoRef.current;
      if (!video || destroyed) return;

      const Hls = (await import("hls.js")).default;

      if (destroyed) return;

      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        hlsRef.current = hls;
        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          onReady();
          video.play().catch(() => {
            /* autoplay blocked -- user will click */
          });
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        // Safari native HLS
        video.src = src;
        video.addEventListener("loadedmetadata", () => {
          onReady();
          video.play().catch(() => {});
        });
      }
    }

    init();

    return () => {
      destroyed = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [src, onReady]);

  return (
    <video
      ref={videoRef}
      poster={poster ?? undefined}
      className="absolute inset-0 h-full w-full object-contain"
      autoPlay
      muted
      playsInline
      controls
    />
  );
}

// ── Main component ────────────────────────────────────────────────────

function StreamPlayer({
  playbackId,
  playbackUrl,
  thumbnailUrl,
  isLive,
  username,
  viewerCount,
  className,
}: StreamPlayerProps) {
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(true);
  const [MuxPlayerComponent, setMuxPlayerComponent] = useState<React.ComponentType<Record<string, unknown>> | null>(null);

  // Dynamically load MuxPlayer on the client to avoid SSR issues
  useEffect(() => {
    if (!playbackId || !isLive) return;

    let cancelled = false;

    import("@mux/mux-player-react").then((mod) => {
      if (!cancelled) {
        setMuxPlayerComponent(() => mod.default);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [playbackId, isLive]);

  const handleHlsReady = useCallback(() => setLoading(false), []);

  const handleMuxReady = useCallback(() => setLoading(false), []);

  // Determine which player to show
  const showMuxPlayer = isLive && playbackId;
  const showHlsPlayer = isLive && !playbackId && playbackUrl;
  const showOffline = !isLive;

  const thumbnailSrc = thumbnailUrl ?? undefined;

  return (
    <div
      className={cn(
        "group relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl shadow-black/50 ring-1 ring-white/5",
        className
      )}
    >
      {/* ── Loading skeleton ─────────────────────────────── */}
      {isLive && loading && <PlayerSkeleton />}

      {/* ── Mux Player ───────────────────────────────────── */}
      {showMuxPlayer && MuxPlayerComponent && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            loading ? "opacity-0" : "opacity-100"
          )}
        >
          <MuxPlayerComponent
            playbackId={playbackId}
            streamType="live"
            autoPlay="muted"
            muted={muted}
            thumbnailTime={0}
            poster={thumbnailSrc}
            primaryColor="#FFFFFF"
            secondaryColor="#000000"
            accentColor="#7c3aed"
            style={{
              width: "100%",
              height: "100%",
              "--media-object-fit": "contain",
            }}
            onCanPlay={handleMuxReady}
          />
        </div>
      )}

      {/* ── Mux Player loading (before dynamic import resolves) */}
      {showMuxPlayer && !MuxPlayerComponent && (
        <PlayerSkeleton />
      )}

      {/* ── HLS fallback player ──────────────────────────── */}
      {showHlsPlayer && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            loading ? "opacity-0" : "opacity-100"
          )}
        >
          <HlsPlayer
            src={playbackUrl}
            poster={thumbnailSrc}
            onReady={handleHlsReady}
          />
        </div>
      )}

      {/* ── Offline state ────────────────────────────────── */}
      {showOffline && (
        <OfflineState thumbnailUrl={thumbnailUrl} username={username} />
      )}

      {/* ── Overlays ─────────────────────────────────────── */}
      {isLive && (
        <>
          {/* Top bar: LIVE badge + viewer count */}
          <div className="pointer-events-none absolute left-0 right-0 top-0 flex items-start justify-between p-3">
            <LiveIndicator size="md" />
            {typeof viewerCount === "number" && (
              <div className="rounded-md bg-black/60 px-2 py-1 backdrop-blur-sm">
                <ViewerCount count={viewerCount} />
              </div>
            )}
          </div>

          {/* Bottom bar: mute toggle (shows on hover) */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                className="pointer-events-auto rounded-full bg-black/60 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export { StreamPlayer };
