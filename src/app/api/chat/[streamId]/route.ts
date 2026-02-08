import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth/session";

// ── Rate limiter (in-memory) ────────────────────────────────────────────
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10_000; // 10 seconds
const RATE_LIMIT_MAX = 5;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(userId) ?? [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  rateLimitMap.set(userId, recent);
  return recent.length < RATE_LIMIT_MAX;
}

function recordMessage(userId: string): void {
  const now = Date.now();
  const timestamps = rateLimitMap.get(userId) ?? [];
  timestamps.push(now);
  rateLimitMap.set(userId, timestamps);
}

// Clean up stale entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of rateLimitMap.entries()) {
    const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (recent.length === 0) {
      rateLimitMap.delete(key);
    } else {
      rateLimitMap.set(key, recent);
    }
  }
}, 60_000);

// ── User select fragment ────────────────────────────────────────────────
const userSelect = {
  id: true,
  username: true,
  displayName: true,
  image: true,
} as const;

// ── GET /api/chat/[streamId] ────────────────────────────────────────────
// Fetch recent messages. Supports ?after=<messageId> for polling.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ streamId: string }> }
) {
  const { streamId } = await params;
  const { searchParams } = new URL(request.url);
  const afterId = searchParams.get("after");

  try {
    // Verify stream exists
    const stream = await prisma.stream.findUnique({
      where: { id: streamId },
      select: { id: true },
    });

    if (!stream) {
      return NextResponse.json({ error: "Stream not found" }, { status: 404 });
    }

    let messages: Awaited<ReturnType<typeof prisma.chatMessage.findMany>> = [];

    if (afterId) {
      // Get the cursor message to find its createdAt
      const cursor = await prisma.chatMessage.findUnique({
        where: { id: afterId },
        select: { createdAt: true },
      });

      if (!cursor) {
        // If cursor not found, return empty array
        messages = [];
      } else {
        messages = await prisma.chatMessage.findMany({
          where: {
            streamId,
            OR: [
              { createdAt: { gt: cursor.createdAt } },
              {
                createdAt: cursor.createdAt,
                id: { gt: afterId },
              },
            ],
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 100,
          include: { user: { select: userSelect } },
        });
      }
    } else {
      // Fetch last 100 messages
      messages = await prisma.chatMessage.findMany({
        where: { streamId },
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { user: { select: userSelect } },
      });
      // Reverse to chronological order
      messages.reverse();
    }

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("[CHAT_GET]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ── POST /api/chat/[streamId] ───────────────────────────────────────────
// Send a chat message. Requires authentication.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ streamId: string }> }
) {
  const { streamId } = await params;

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limit check
    if (!checkRateLimit(user.id)) {
      return NextResponse.json(
        { error: "Rate limited. Slow down!" },
        { status: 429 }
      );
    }

    // Parse and validate body
    const body = await request.json();
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (content.length === 0) {
      return NextResponse.json(
        { error: "Message cannot be empty" },
        { status: 400 }
      );
    }

    if (content.length > 500) {
      return NextResponse.json(
        { error: "Message cannot exceed 500 characters" },
        { status: 400 }
      );
    }

    // Verify stream exists
    const stream = await prisma.stream.findUnique({
      where: { id: streamId },
      select: { id: true },
    });

    if (!stream) {
      return NextResponse.json({ error: "Stream not found" }, { status: 404 });
    }

    // Record rate limit hit
    recordMessage(user.id);

    // Create the message
    const message = await prisma.chatMessage.create({
      data: {
        streamId,
        userId: user.id,
        content,
      },
      include: { user: { select: userSelect } },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("[CHAT_POST]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
