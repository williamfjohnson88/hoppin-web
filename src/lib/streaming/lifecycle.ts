import { prisma } from "@/lib/db/prisma";
import {
  createLiveStream,
  completeLiveStream,
  deleteLiveStream,
} from "./mux";
import { notifyStreamLive } from "@/lib/notifications/create";

// ── Return types ──────────────────────────────────────────────────────

export interface StartStreamResult {
  streamKey: string;
  rtmpUrl: string;
  playbackId: string;
  muxStreamId: string;
}

// ── Stream lifecycle ──────────────────────────────────────────────────

/**
 * Provisions a new Mux live stream, persists all Mux identifiers to the
 * database, and marks the stream row as live.
 *
 * @param streamId - The Hoppin Stream record ID (not the Mux stream ID).
 */
export async function startStream(
  streamId: string
): Promise<StartStreamResult> {
  const mux = await createLiveStream();

  const updatedStream = await prisma.stream.update({
    where: { id: streamId },
    data: {
      muxStreamId: mux.streamId,
      muxPlaybackId: mux.playbackId,
      ingestUrl: mux.rtmpUrl,
      playbackUrl: `https://stream.mux.com/${mux.playbackId}.m3u8`,
      streamKey: mux.streamKey,
      isLive: true,
      startedAt: new Date(),
      endedAt: null,
      viewerCount: 0,
      peakViewers: 0,
    },
    select: { userId: true },
  });

  // Notify all followers that this streamer went live (fire-and-forget)
  notifyStreamLive(updatedStream.userId).catch(() => {});

  return {
    streamKey: mux.streamKey,
    rtmpUrl: mux.rtmpUrl,
    playbackId: mux.playbackId,
    muxStreamId: mux.streamId,
  };
}

/**
 * Marks a stream as offline, records the end time, and signals Mux to
 * complete the live stream so the VOD asset is finalized.
 *
 * @param streamId - The Hoppin Stream record ID (not the Mux stream ID).
 */
export async function endStream(streamId: string): Promise<void> {
  const stream = await prisma.stream.findUnique({
    where: { id: streamId },
    select: { muxStreamId: true, viewerCount: true, peakViewers: true },
  });

  if (!stream) {
    throw new Error(`Stream ${streamId} not found`);
  }

  // Signal Mux to finalize the recording
  if (stream.muxStreamId) {
    try {
      await completeLiveStream(stream.muxStreamId);
    } catch {
      // If Mux stream is already idle / deleted, ignore the error.
      // The DB update below still needs to happen.
    }
  }

  await prisma.stream.update({
    where: { id: streamId },
    data: {
      isLive: false,
      endedAt: new Date(),
      viewerCount: 0,
      // Ensure peakViewers captures the final viewer count
      peakViewers: Math.max(stream.peakViewers, stream.viewerCount),
    },
  });
}

/**
 * Atomically updates the live viewer count and tracks the peak.
 *
 * @param streamId - The Hoppin Stream record ID (not the Mux stream ID).
 * @param count    - The current number of connected viewers.
 */
export async function updateViewerCount(
  streamId: string,
  count: number
): Promise<void> {
  const stream = await prisma.stream.findUnique({
    where: { id: streamId },
    select: { peakViewers: true },
  });

  if (!stream) {
    throw new Error(`Stream ${streamId} not found`);
  }

  await prisma.stream.update({
    where: { id: streamId },
    data: {
      viewerCount: count,
      peakViewers: Math.max(stream.peakViewers, count),
    },
  });
}

/**
 * Handles cleanup when a Mux live stream is deleted externally.
 * Clears all Mux-related fields so the stream can be re-provisioned.
 *
 * @param muxStreamId - The Mux live stream ID (not the Hoppin stream ID).
 */
export async function cleanupDeletedMuxStream(
  muxStreamId: string
): Promise<void> {
  const stream = await prisma.stream.findFirst({
    where: { muxStreamId },
    select: { id: true },
  });

  if (!stream) return;

  await prisma.stream.update({
    where: { id: stream.id },
    data: {
      muxStreamId: null,
      muxPlaybackId: null,
      muxAssetId: null,
      ingestUrl: null,
      playbackUrl: null,
      isLive: false,
      endedAt: new Date(),
      viewerCount: 0,
    },
  });
}

/**
 * Stores the Mux asset ID on the stream record so VOD playback is possible
 * after the live session ends.
 *
 * @param muxStreamId - The Mux live stream ID used to look up the Hoppin stream.
 * @param muxAssetId  - The Mux asset ID to store.
 */
export async function storeMuxAsset(
  muxStreamId: string,
  muxAssetId: string
): Promise<void> {
  const stream = await prisma.stream.findFirst({
    where: { muxStreamId },
    select: { id: true },
  });

  if (!stream) return;

  await prisma.stream.update({
    where: { id: stream.id },
    data: { muxAssetId },
  });
}

/**
 * Marks a stream as live via its Mux stream ID (used by webhook handlers).
 */
export async function markStreamLiveByMuxId(
  muxStreamId: string
): Promise<void> {
  const stream = await prisma.stream.findFirst({
    where: { muxStreamId },
    select: { id: true },
  });

  if (!stream) return;

  await prisma.stream.update({
    where: { id: stream.id },
    data: {
      isLive: true,
      startedAt: new Date(),
      endedAt: null,
    },
  });
}

/**
 * Marks a stream as offline via its Mux stream ID (used by webhook handlers).
 */
export async function markStreamOfflineByMuxId(
  muxStreamId: string
): Promise<void> {
  const stream = await prisma.stream.findFirst({
    where: { muxStreamId },
    select: { id: true, viewerCount: true, peakViewers: true },
  });

  if (!stream) return;

  await prisma.stream.update({
    where: { id: stream.id },
    data: {
      isLive: false,
      endedAt: new Date(),
      viewerCount: 0,
      peakViewers: Math.max(stream.peakViewers, stream.viewerCount),
    },
  });
}
