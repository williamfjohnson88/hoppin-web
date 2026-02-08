import { prisma } from "@/lib/db/prisma";

interface BanCheckResult {
  banned: boolean;
  reason?: string;
  expiresAt?: Date;
}

export async function checkBanned(userId: string): Promise<BanCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      bannedAt: true,
      banReason: true,
    },
  });

  if (!user || !user.bannedAt) {
    return { banned: false };
  }

  // Ban is active
  return {
    banned: true,
    reason: user.banReason ?? undefined,
  };
}
