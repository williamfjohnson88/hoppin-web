import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/guards";

type RouteContext = { params: Promise<{ username: string }> };

// POST - Ban a user (admin only)
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { username } = await context.params;

    const body = await request.json();
    const { reason } = body as { reason?: string };

    if (!reason) {
      return NextResponse.json(
        { error: "reason is required" },
        { status: 400 }
      );
    }

    // Find the user to ban
    const targetUser = await prisma.user.findUnique({
      where: { username },
      select: { id: true, role: true, bannedAt: true },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Prevent banning admins
    if (targetUser.role === "ADMIN") {
      return NextResponse.json(
        { error: "Cannot ban an admin user" },
        { status: 403 }
      );
    }

    // Already banned check
    if (targetUser.bannedAt) {
      return NextResponse.json(
        { error: "User is already banned" },
        { status: 409 }
      );
    }

    // Ban the user and end all their active streams in a transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { username },
        data: {
          bannedAt: new Date(),
          banReason: reason,
        },
      }),
      prisma.stream.updateMany({
        where: {
          userId: targetUser.id,
          isLive: true,
        },
        data: {
          isLive: false,
          endedAt: new Date(),
        },
      }),
    ]);

    return NextResponse.json({
      message: `User @${username} has been banned`,
      reason,
    });
  } catch (err) {
    console.error("POST /api/users/[username]/ban error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Unban a user (admin only)
export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { username } = await context.params;

    // Find the user
    const targetUser = await prisma.user.findUnique({
      where: { username },
      select: { id: true, bannedAt: true },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (!targetUser.bannedAt) {
      return NextResponse.json(
        { error: "User is not banned" },
        { status: 409 }
      );
    }

    await prisma.user.update({
      where: { username },
      data: {
        bannedAt: null,
        banReason: null,
      },
    });

    return NextResponse.json({
      message: `User @${username} has been unbanned`,
    });
  } catch (err) {
    console.error("DELETE /api/users/[username]/ban error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
