import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/guards";
import { FollowSchema } from "@/lib/validators/follow";
import { rateLimit } from "@/lib/rate-limit/middleware";
import { authLimiter } from "@/lib/rate-limit";
import { notifyFollow } from "@/lib/notifications/create";

export async function POST(request: NextRequest) {
  try {
    const rl = rateLimit(authLimiter, request);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: rl.headers }
      );
    }

    const { error, user } = await requireAuth();
    if (error) return error;

    const body = await request.json();
    const parsed = FollowSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { targetUserId, action } = parsed.data;

    // Prevent self-follow
    if (targetUserId === user!.id) {
      return NextResponse.json(
        { error: "Cannot follow yourself" },
        { status: 400 }
      );
    }

    // Verify target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (action === "follow") {
      await prisma.follow.upsert({
        where: {
          followerId_followingId: {
            followerId: user!.id,
            followingId: targetUserId,
          },
        },
        create: {
          followerId: user!.id,
          followingId: targetUserId,
        },
        update: {},
      });

      // Send follow notification (fire-and-forget, don't block the response)
      notifyFollow(user!.id, targetUserId).catch(() => {});
    } else {
      await prisma.follow.deleteMany({
        where: {
          followerId: user!.id,
          followingId: targetUserId,
        },
      });
    }

    const followerCount = await prisma.follow.count({
      where: { followingId: targetUserId },
    });

    return NextResponse.json({
      following: action === "follow",
      followerCount,
    });
  } catch (error) {
    console.error("POST /api/follow error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
