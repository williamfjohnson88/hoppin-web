import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/guards";
import { UpdateStreamSchema } from "@/lib/validators/stream";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const stream = await prisma.stream.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true,
            displayName: true,
            image: true,
          },
        },
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!stream) {
      return NextResponse.json(
        { error: "Stream not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(stream);
  } catch (error) {
    console.error("GET /api/streams/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { error, user } = await requireAuth();
    if (error) return error;

    const { id } = await context.params;

    const stream = await prisma.stream.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!stream) {
      return NextResponse.json(
        { error: "Stream not found" },
        { status: 404 }
      );
    }

    if (stream.userId !== user!.id) {
      return NextResponse.json(
        { error: "Not authorized to update this stream" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = UpdateStreamSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await prisma.stream.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/streams/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { error, user } = await requireAuth();
    if (error) return error;

    const { id } = await context.params;

    const stream = await prisma.stream.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!stream) {
      return NextResponse.json(
        { error: "Stream not found" },
        { status: 404 }
      );
    }

    if (stream.userId !== user!.id) {
      return NextResponse.json(
        { error: "Not authorized to delete this stream" },
        { status: 403 }
      );
    }

    await prisma.stream.update({
      where: { id },
      data: {
        isLive: false,
        endedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/streams/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
