import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search");

    const where = search
      ? { name: { contains: search, mode: "insensitive" as const } }
      : {};

    const tags = await prisma.tag.findMany({
      where,
      orderBy: { streamCount: "desc" },
      take: 50,
    });

    return NextResponse.json(tags, {
      headers: {
        "Cache-Control": "public, s-maxage=30",
      },
    });
  } catch (error) {
    console.error("GET /api/tags error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
