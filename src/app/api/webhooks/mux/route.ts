import { NextRequest, NextResponse } from "next/server";
import {
  markStreamLiveByMuxId,
  markStreamOfflineByMuxId,
  cleanupDeletedMuxStream,
  storeMuxAsset,
} from "@/lib/streaming/lifecycle";

// Mux webhook event shape (minimal -- we only type what we use)
interface MuxWebhookEvent {
  type: string;
  data: {
    id: string;
    playback_ids?: Array<{ id: string; policy: string }>;
    live_stream_id?: string;
    status?: string;
    [key: string]: unknown;
  };
}

/**
 * Verifies the Mux webhook signature when MUX_WEBHOOK_SECRET is set.
 * In development without the secret the verification is skipped.
 */
async function verifyWebhook(
  rawBody: string,
  headers: Headers
): Promise<boolean> {
  const secret = process.env.MUX_WEBHOOK_SECRET;

  if (!secret) {
    // In development you can omit the secret to skip verification.
    console.warn(
      "[mux webhook] MUX_WEBHOOK_SECRET is not set -- skipping signature verification"
    );
    return true;
  }

  try {
    // Dynamic import to avoid initializing the Mux client at module level
    const { getMuxWebhooks } = await import("@/lib/streaming/mux");
    const webhooks = getMuxWebhooks();

    // The SDK's unwrap method validates the signature and returns the typed event.
    // We only need the verification side-effect here.
    webhooks.unwrap(rawBody, headers, secret);
    return true;
  } catch (err) {
    console.error("[mux webhook] Signature verification failed:", err);
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();

    // ── Verify signature ────────────────────────────────
    const isValid = await verifyWebhook(rawBody, request.headers);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const event: MuxWebhookEvent = JSON.parse(rawBody);

    console.log(`[mux webhook] Received event: ${event.type}`);

    // ── Route events ────────────────────────────────────

    switch (event.type) {
      // Stream went active -- an encoder has connected and is broadcasting.
      case "video.live_stream.active": {
        const muxStreamId = event.data.id;
        await markStreamLiveByMuxId(muxStreamId);
        break;
      }

      // Stream went idle -- the encoder disconnected or the reconnect window expired.
      case "video.live_stream.idle": {
        const muxStreamId = event.data.id;
        await markStreamOfflineByMuxId(muxStreamId);
        break;
      }

      // Live stream was deleted in Mux (e.g. via dashboard).
      case "video.live_stream.deleted": {
        const muxStreamId = event.data.id;
        await cleanupDeletedMuxStream(muxStreamId);
        break;
      }

      // A VOD asset generated from the live stream is now ready for playback.
      case "video.asset.ready": {
        const assetId = event.data.id;
        const liveStreamId = event.data.live_stream_id;

        if (liveStreamId && assetId) {
          await storeMuxAsset(liveStreamId, assetId);
        }
        break;
      }

      default:
        // Acknowledge events we don't handle so Mux doesn't retry.
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[mux webhook] Error processing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
