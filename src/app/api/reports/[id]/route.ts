import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/guards";

type RouteContext = { params: Promise<{ id: string }> };

const VALID_STATUSES = ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"] as const;
type ReportStatusValue = (typeof VALID_STATUSES)[number];

function isValidStatus(value: string): value is ReportStatusValue {
  return VALID_STATUSES.includes(value as ReportStatusValue);
}

// GET - Get single report with full details (admin only)
export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await context.params;

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            displayName: true,
            image: true,
            email: true,
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    // Fetch target details based on targetType
    let target: Record<string, unknown> | null = null;

    if (report.targetType === "user") {
      const user = await prisma.user.findUnique({
        where: { id: report.targetId },
        select: {
          id: true,
          username: true,
          displayName: true,
          image: true,
          email: true,
          bannedAt: true,
          banReason: true,
          role: true,
        },
      });
      target = user;
    } else if (report.targetType === "stream") {
      const stream = await prisma.stream.findUnique({
        where: { id: report.targetId },
        select: {
          id: true,
          title: true,
          isLive: true,
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
        },
      });
      target = stream as unknown as Record<string, unknown>;
    } else if (report.targetType === "message") {
      const message = await prisma.chatMessage.findUnique({
        where: { id: report.targetId },
        select: {
          id: true,
          content: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
        },
      });
      target = message as unknown as Record<string, unknown>;
    }

    return NextResponse.json({ ...report, target });
  } catch (err) {
    console.error("GET /api/reports/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PATCH - Update report status (admin only)
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await context.params;

    const body = await request.json();
    const { status } = body as { status?: string };

    if (!status) {
      return NextResponse.json(
        { error: "status is required" },
        { status: 400 }
      );
    }

    if (!isValidStatus(status)) {
      return NextResponse.json(
        { error: "status must be one of: PENDING, REVIEWED, RESOLVED, DISMISSED" },
        { status: 400 }
      );
    }

    // Check report exists
    const existing = await prisma.report.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.report.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/reports/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
