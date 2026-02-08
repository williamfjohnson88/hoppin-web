import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { rateLimit } from "@/lib/rate-limit/middleware";
import { apiLimiter } from "@/lib/rate-limit";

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
    const q = searchParams.get("q");

    if (!q || q.trim().length === 0) {
      return NextResponse.json(
        { error: "Query parameter 'q' is required" },
        { status: 400 }
      );
    }

    const query = q.trim();

    const [users, streams, categories] = await Promise.all([
      prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query, mode: "insensitive" } },
            { displayName: { contains: query, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          username: true,
          displayName: true,
          image: true,
          role: true,
        },
        take: 5,
      }),
      prisma.stream.findMany({
        where: {
          title: { contains: query, mode: "insensitive" },
          isLive: true,
        },
        select: {
          id: true,
          title: true,
          thumbnailUrl: true,
          viewerCount: true,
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
        take: 5,
      }),
      prisma.category.findMany({
        where: {
          name: { contains: query, mode: "insensitive" },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          icon: true,
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({ users, streams, categories });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
