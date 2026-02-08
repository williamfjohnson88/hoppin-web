import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const timestamp = new Date().toISOString();
  const version = process.env.npm_package_version ?? "0.1.0";

  let dbStatus: "connected" | "disconnected" = "disconnected";

  try {
    // Simple connectivity check — raw query avoids schema dependency
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "connected";
  } catch {
    // Database unreachable — report but don't crash
    dbStatus = "disconnected";
  }

  const status = dbStatus === "connected" ? "ok" : "degraded";
  const httpStatus = dbStatus === "connected" ? 200 : 503;

  return NextResponse.json(
    {
      status,
      timestamp,
      version,
      db: dbStatus,
    },
    { status: httpStatus }
  );
}
