import Mux from "@mux/mux-node";

/**
 * Mux streaming client for Hoppin.
 * Uses lazy initialization -- the client is only created when first accessed,
 * so the app won't crash at import time if env vars are missing.
 */

let _mux: Mux | null = null;

function getMuxClient(): Mux {
  if (_mux) return _mux;

  const tokenId = process.env.MUX_TOKEN_ID;
  const tokenSecret = process.env.MUX_TOKEN_SECRET;

  if (!tokenId || !tokenSecret) {
    throw new Error(
      "Mux credentials are not configured. Set MUX_TOKEN_ID and MUX_TOKEN_SECRET environment variables."
    );
  }

  _mux = new Mux({ tokenId, tokenSecret });
  return _mux;
}

// ── Return types ──────────────────────────────────────────────────────

export interface MuxLiveStreamResult {
  streamKey: string;
  playbackId: string;
  streamId: string;
  rtmpUrl: string;
}

export interface MuxLiveStreamInfo {
  id: string;
  status: "active" | "idle" | "disabled";
  streamKey: string;
  playbackIds: Array<{ id: string; policy: string }>;
  activeAssetId?: string;
  recentAssetIds?: string[];
}

export interface MuxAssetInfo {
  id: string;
  status: string;
  playbackIds: Array<{ id: string; policy: string }>;
  duration?: number;
}

// ── Public API ────────────────────────────────────────────────────────

const MUX_RTMP_URL = "rtmp://global-live.mux.com:5222/app";

/**
 * Creates a new Mux live stream configured for low-latency public playback
 * with automatic VOD asset creation.
 */
export async function createLiveStream(): Promise<MuxLiveStreamResult> {
  const mux = getMuxClient();

  const liveStream = await mux.video.liveStreams.create({
    playback_policies: ["public"],
    new_asset_settings: {
      playback_policies: ["public"],
    },
    latency_mode: "low",
    reconnect_window: 60,
  });

  const playbackId = liveStream.playback_ids?.[0]?.id;
  if (!playbackId) {
    throw new Error("Mux did not return a playback ID for the live stream.");
  }

  return {
    streamKey: liveStream.stream_key,
    playbackId,
    streamId: liveStream.id,
    rtmpUrl: MUX_RTMP_URL,
  };
}

/**
 * Deletes a Mux live stream by its ID.
 * This terminates any active ingest and removes the stream from Mux.
 */
export async function deleteLiveStream(muxStreamId: string): Promise<void> {
  const mux = getMuxClient();
  await mux.video.liveStreams.delete(muxStreamId);
}

/**
 * Retrieves the current state of a Mux live stream.
 * Returns null if the stream does not exist.
 */
export async function getLiveStream(
  muxStreamId: string
): Promise<MuxLiveStreamInfo | null> {
  const mux = getMuxClient();

  try {
    const ls = await mux.video.liveStreams.retrieve(muxStreamId);
    return {
      id: ls.id,
      status: ls.status,
      streamKey: ls.stream_key,
      playbackIds: (ls.playback_ids ?? []).map((p) => ({
        id: p.id,
        policy: p.policy,
      })),
      activeAssetId: ls.active_asset_id,
      recentAssetIds: ls.recent_asset_ids,
    };
  } catch (err) {
    if (err instanceof Mux.NotFoundError) return null;
    throw err;
  }
}

/**
 * Retrieves a Mux asset by its ID.
 * Returns null if the asset does not exist.
 */
export async function getAsset(
  muxAssetId: string
): Promise<MuxAssetInfo | null> {
  const mux = getMuxClient();

  try {
    const asset = await mux.video.assets.retrieve(muxAssetId);
    return {
      id: asset.id,
      status: asset.status,
      playbackIds: (asset.playback_ids ?? []).map((p) => ({
        id: p.id,
        policy: p.policy,
      })),
      duration: asset.duration,
    };
  } catch (err) {
    if (err instanceof Mux.NotFoundError) return null;
    throw err;
  }
}

/**
 * Signals the live stream to complete, finalizing the recorded asset.
 */
export async function completeLiveStream(muxStreamId: string): Promise<void> {
  const mux = getMuxClient();
  await mux.video.liveStreams.complete(muxStreamId);
}

/**
 * Returns the Mux webhook verification helper.
 * The caller is responsible for providing the raw body and headers.
 */
export function getMuxWebhooks() {
  const mux = getMuxClient();
  return mux.webhooks;
}
