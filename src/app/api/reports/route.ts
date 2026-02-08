import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth, requireAdmin } from "@/lib/auth/guards";

const VALID_TARGET_TYPES = ["user", "stream", "message"] as const;
type TargetType = (typeof VALID_TARGET_TYPES)[number];

const VALID_REASONS = [
  "Spam",
  "Harassment",
  "Inappropriate content",
  "Impersonation",
  "Other",
] as const;

function isValidTargetType(value: string): value is TargetType {
  return VALID_TARGET_TYPES.includes(value as TargetType);
}

function isValidReason(value: string): boolean {
  return VALID_REASONS.includes(value as (typeof VALID_REASONS)[number]);
}

// POST - Create a report (authenticated users)
export async function POST(request: NextRequest) {
  try {
    const { error, user } = await requireAuth();
    if (error) return error;

    const body = await request.json();
    const { targetType, targetId, reason, details } = body as {
      targetType?: string;
      targetId?: string;
      reason?: string;
      details?: string;
    };

    // Validate required fields
    if (!targetType || !targetId || !reason) {
      return NextResponse.json(
        { error: "targetType, targetId, and reason are required" },
        { status: 400 }
      );
    }

    // Validate targetType
    if (!isValidTargetType(targetType)) {
      return NextResponse.json(
        { error: "targetType must be one of: user, stream, message" },
        { status: 400 }
      );
    }

    // Validate reason
    if (!isValidReason(reason)) {
      return NextResponse.json(
        { error: "Invalid reason. Must be one of: Spam, Harassment, Inappropriate content, Impersonation, Other" },
        { status: 400 }
      );
    }

    // Validate details length
    if (details && details.length > 1000) {
      return NextResponse.json(
        { error: "Details must be 1000 characters or fewer" },
        { status: 400 }
      );
    }

    // Prevent self-reporting for user type
    if (targetType === "user" && targetId === user!.id) {
      return NextResponse.json(
        { error: "You cannot report yourself" },
        { status: 400 }
      );
    }

    // Prevent duplicate pending reports from the same user
    const existingReport = await prisma.report.findFirst({
      where: {
        reporterId: user!.id,
        targetType,
        targetId,
        status: "PENDING",
      },
    });

    if (existingReport) {
      return NextResponse.json(
        { error: "You have already submitted a report for this content that is still pending" },
        { status: 409 }
      );
    }

    const report = await prisma.report.create({
      data: {
        reporterId: user!.id,
        targetType,
        targetId,
        reason,
        details: details || null,
      },
    });

    return NextResponse.json(
      { message: "Report submitted successfully", report: { id: report.id, status: report.status } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reports error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET - List reports (admin only)
export async function GET(request: NextRequest) {
  try {
    const { error, user } = await requireAdmin();
    if (error) return error;

    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status") || undefined;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
    const skip = (page - 1) * limit;

    // Build filter
    const where: Record<string, unknown> = {};
    if (status && ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"].includes(status)) {
      where.status = status;
    }

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        include: {
          reporter: {
            select: {
              id: true,
              username: true,
              displayName: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.report.count({ where }),
    ]);

    return NextResponse.json({
      reports,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /api/reports error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
