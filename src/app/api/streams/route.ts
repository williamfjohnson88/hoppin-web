import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireCreator } from "@/lib/auth/guards";
import {
  CreateStreamSchema,
  StreamQuerySchema,
  SIZE_RANGES,
} from "@/lib/validators/stream";
import type { Prisma } from "@prisma/client";
import { rateLimit } from "@/lib/rate-limit/middleware";
import { apiLimiter, authLimiter } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const rl = rateLimit(apiLimiter, request);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: rl.headers }
      );
    }

    const { searchParams } = request.nextUrl;
    const rawParams = Object.fromEntries(searchParams.entries());

    const parsed = StreamQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { category, tags, region, size, live, search, page, limit, sort } =
      parsed.data;

    // Build where clause
    const where: Prisma.StreamWhereInput = {};

    if (live === "true") {
      where.isLive = true;
    } else if (live === "false") {
      where.isLive = false;
    }

    if (category) {
      where.category = { slug: category };
    }

    if (tags) {
      where.tags = { hasSome: tags.split(",") };
    }

    if (region) {
      where.region = { in: region.split(",") };
    }

    if (size) {
      where.viewerCount = SIZE_RANGES[size];
    }

    if (search) {
      where.title = { contains: search, mode: "insensitive" };
    }

    // Build orderBy
    let orderBy: Prisma.StreamOrderByWithRelationInput[];

    switch (sort) {
      case "recent":
        orderBy = [{ startedAt: "desc" }];
        break;
      case "trending":
        orderBy = [{ isLive: "desc" }, { viewerCount: "desc" }];
        break;
      case "viewers":
      default:
        orderBy = [{ viewerCount: "desc" }];
        break;
    }

    const skip = (page - 1) * limit;

    const [streams, total] = await Promise.all([
      prisma.stream.findMany({
        where,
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
        orderBy,
        skip,
        take: limit,
      }),
      prisma.stream.count({ where }),
    ]);

    return NextResponse.json(
      { streams, total, page, limit },
      {
        headers: {
          "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/streams error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const rl = rateLimit(authLimiter, request);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: rl.headers }
      );
    }

    const { error, user } = await requireCreator();
    if (error) return error;

    const body = await request.json();
    const parsed = CreateStreamSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const stream = await prisma.stream.create({
      data: {
        ...parsed.data,
        userId: user!.id,
      },
    });

    return NextResponse.json(stream, { status: 201 });
  } catch (error) {
    console.error("POST /api/streams error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
