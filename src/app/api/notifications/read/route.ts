import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/guards";

/**
 * POST /api/notifications/read
 * Mark notifications as read.
 * Body: { ids: string[] } to mark specific notifications,
 *    or { all: true } to mark all as read.
 * Returns updated unread count.
 */
export async function POST(request: NextRequest) {
  try {
    const { error, user } = await requireAuth();
    if (error) return error;

    const body = await request.json();
    const { ids, all } = body as { ids?: string[]; all?: boolean };

    if (!all && (!ids || !Array.isArray(ids) || ids.length === 0)) {
      return NextResponse.json(
        { error: "Provide { ids: string[] } or { all: true }" },
        { status: 400 }
      );
    }

    if (all) {
      // Mark all unread notifications as read for this user
      await prisma.notification.updateMany({
        where: { userId: user!.id, read: false },
        data: { read: true },
      });
    } else {
      // Mark specific notifications as read (only if they belong to this user)
      await prisma.notification.updateMany({
        where: {
          id: { in: ids! },
          userId: user!.id,
        },
        data: { read: true },
      });
    }

    const unreadCount = await prisma.notification.count({
      where: { userId: user!.id, read: false },
    });

    return NextResponse.json({ unreadCount });
  } catch (error) {
    console.error("POST /api/notifications/read error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
