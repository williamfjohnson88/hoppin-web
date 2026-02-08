import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";

const POLL_INTERVAL_MS = 1500;
const KEEPALIVE_INTERVAL_MS = 15_000;
const MAX_CONNECTION_MS = 5 * 60 * 1000; // 5 minutes

const userSelect = {
  id: true,
  username: true,
  displayName: true,
  image: true,
} as const;

export const dynamic = "force-dynamic";

// ── GET /api/chat/[streamId]/stream ─────────────────────────────────────
// Server-Sent Events endpoint for real-time chat messages.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ streamId: string }> }
) {
  const { streamId } = await params;

  // Verify stream exists
  const stream = await prisma.stream.findUnique({
    where: { id: streamId },
    select: { id: true },
  });

  if (!stream) {
    return new Response("Stream not found", { status: 404 });
  }

  const encoder = new TextEncoder();
  let closed = false;

  const readable = new ReadableStream({
    async start(controller) {
      const connectionStart = Date.now();
      let lastMessageId: string | null = null;

      // Get the latest message ID so we only send new ones
      const latest = await prisma.chatMessage.findFirst({
        where: { streamId },
        orderBy: { createdAt: "desc" },
        select: { id: true },
      });
      lastMessageId = latest?.id ?? null;

      // Send initial connected event
      try {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "connected" })}\n\n`)
        );
      } catch {
        closed = true;
        return;
      }

      // Polling loop
      const pollInterval = setInterval(async () => {
        if (closed) {
          clearInterval(pollInterval);
          return;
        }

        // Check max connection time
        if (Date.now() - connectionStart >= MAX_CONNECTION_MS) {
          try {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "reconnect" })}\n\n`
              )
            );
            controller.close();
          } catch {
            // Stream already closed
          }
          closed = true;
          clearInterval(pollInterval);
          return;
        }

        try {
          let messages: Awaited<ReturnType<typeof prisma.chatMessage.findMany>> = [];

          if (lastMessageId) {
            const cursor = await prisma.chatMessage.findUnique({
              where: { id: lastMessageId },
              select: { createdAt: true },
            });

            if (cursor) {
              messages = await prisma.chatMessage.findMany({
                where: {
                  streamId,
                  OR: [
                    { createdAt: { gt: cursor.createdAt } },
                    {
                      createdAt: cursor.createdAt,
                      id: { gt: lastMessageId },
                    },
                  ],
                },
                orderBy: [{ createdAt: "asc" }, { id: "asc" }],
                include: { user: { select: userSelect } },
              });
            } else {
              messages = [];
            }
          } else {
            // No previous messages, get any new ones
            messages = await prisma.chatMessage.findMany({
              where: { streamId },
              orderBy: [{ createdAt: "asc" }, { id: "asc" }],
              include: { user: { select: userSelect } },
            });
          }

          if (messages.length > 0) {
            lastMessageId = messages[messages.length - 1].id;

            for (const msg of messages) {
              if (closed) break;
              try {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "message", message: msg })}\n\n`
                  )
                );
              } catch {
                closed = true;
                break;
              }
            }
          }
        } catch (error) {
          console.error("[SSE_POLL]", error);
        }
      }, POLL_INTERVAL_MS);

      // Keepalive ping
      const keepaliveInterval = setInterval(() => {
        if (closed) {
          clearInterval(keepaliveInterval);
          return;
        }
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "ping" })}\n\n`)
          );
        } catch {
          closed = true;
          clearInterval(keepaliveInterval);
        }
      }, KEEPALIVE_INTERVAL_MS);

      // Handle client disconnect via AbortSignal
      request.signal.addEventListener("abort", () => {
        closed = true;
        clearInterval(pollInterval);
        clearInterval(keepaliveInterval);
        try {
          controller.close();
        } catch {
          // Already closed
        }
      });
    },

    cancel() {
      closed = true;
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
