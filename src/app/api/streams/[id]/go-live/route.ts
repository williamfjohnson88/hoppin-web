import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireCreator } from "@/lib/auth/guards";
import { startStream, endStream } from "@/lib/streaming/lifecycle";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/streams/:id/go-live
 *
 * Creator starts streaming -- provisions a Mux live stream and returns the
 * RTMP ingest URL + stream key so the creator can configure their encoder.
 */
export async function POST(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { error, user } = await requireCreator();
    if (error) return error;

    const { id } = await context.params;

    // ── Verify ownership ──────────────────────────────
    const stream = await prisma.stream.findUnique({
      where: { id },
      select: { userId: true, isLive: true, muxStreamId: true },
    });

    if (!stream) {
      return NextResponse.json(
        { error: "Stream not found" },
        { status: 404 }
      );
    }

    if (stream.userId !== user!.id) {
      return NextResponse.json(
        { error: "Not authorized to manage this stream" },
        { status: 403 }
      );
    }

    if (stream.isLive) {
      return NextResponse.json(
        { error: "Stream is already live" },
        { status: 409 }
      );
    }

    // ── Provision Mux live stream ─────────────────────
    const result = await startStream(id);

    return NextResponse.json({
      rtmpUrl: result.rtmpUrl,
      streamKey: result.streamKey,
      playbackId: result.playbackId,
      playbackUrl: `https://stream.mux.com/${result.playbackId}.m3u8`,
    });
  } catch (error) {
    console.error("POST /api/streams/[id]/go-live error:", error);
    return NextResponse.json(
      { error: "Failed to start stream" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/streams/:id/go-live
 *
 * Creator stops streaming -- ends the Mux live stream and marks the Hoppin
 * stream as offline.
 */
export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { error, user } = await requireCreator();
    if (error) return error;

    const { id } = await context.params;

    // ── Verify ownership ──────────────────────────────
    const stream = await prisma.stream.findUnique({
      where: { id },
      select: { userId: true, isLive: true },
    });

    if (!stream) {
      return NextResponse.json(
        { error: "Stream not found" },
        { status: 404 }
      );
    }

    if (stream.userId !== user!.id) {
      return NextResponse.json(
        { error: "Not authorized to manage this stream" },
        { status: 403 }
      );
    }

    if (!stream.isLive) {
      return NextResponse.json(
        { error: "Stream is not currently live" },
        { status: 409 }
      );
    }

    // ── End stream ────────────────────────────────────
    await endStream(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/streams/[id]/go-live error:", error);
    return NextResponse.json(
      { error: "Failed to end stream" },
      { status: 500 }
    );
  }
}
