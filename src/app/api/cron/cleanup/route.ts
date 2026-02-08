import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Cron job: daily cleanup of stale data.
 * Called by Vercel Cron (vercel.json) or external scheduler.
 *
 * - Purges expired sessions
 * - Purges expired verification tokens
 * - Marks stale live streams as offline
 */
export async function GET(request: Request) {
  // Verify cron secret in production to prevent unauthorized access
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const results: Record<string, number> = {};

  try {
    // 1. Delete expired sessions
    const expiredSessions = await prisma.session.deleteMany({
      where: { expires: { lt: now } },
    });
    results.expiredSessions = expiredSessions.count;

    // 2. Delete expired verification tokens
    const expiredTokens = await prisma.verificationToken.deleteMany({
      where: { expires: { lt: now } },
    });
    results.expiredTokens = expiredTokens.count;

    // 3. Mark streams that have been "live" for more than 24 hours as offline
    //    (likely a stale state from a missed webhook)
    const staleThreshold = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const staleStreams = await prisma.stream.updateMany({
      where: {
        isLive: true,
        startedAt: { lt: staleThreshold },
      },
      data: {
        isLive: false,
        endedAt: now,
      },
    });
    results.staleStreams = staleStreams.count;

    return NextResponse.json({
      status: "ok",
      timestamp: now.toISOString(),
      cleaned: results,
    });
  } catch (error) {
    console.error("[Cron Cleanup] Error:", error);
    return NextResponse.json(
      { status: "error", message: "Cleanup failed" },
      { status: 500 }
    );
  }
}
