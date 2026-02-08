import { NextResponse } from "next/server";
import { getSession } from "./session";

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), user: null };
  }
  return { error: null, user: session.user };
}

export async function requireCreator() {
  const session = await getSession();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), user: null };
  }
  if (session.user.role !== "CREATOR" && session.user.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Creator access required" }, { status: 403 }), user: null };
  }
  return { error: null, user: session.user };
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), user: null };
  }
  if (session.user.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Admin access required" }, { status: 403 }), user: null };
  }
  return { error: null, user: session.user };
}
