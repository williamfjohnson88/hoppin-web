import { prisma } from "@/lib/db/prisma";

/**
 * Create a follow notification for the user being followed.
 * "X started following you" with a link to the follower's profile.
 */
export async function notifyFollow(
  followerId: string,
  followingId: string
): Promise<void> {
  try {
    const follower = await prisma.user.findUnique({
      where: { id: followerId },
      select: { displayName: true, username: true },
    });

    if (!follower) return;

    const name = follower.displayName ?? follower.username ?? "Someone";
    const link = follower.username ? `/creator/${follower.username}` : null;

    await prisma.notification.create({
      data: {
        userId: followingId,
        type: "follow",
        title: `${name} started following you`,
        link,
      },
    });
  } catch (error) {
    console.error("notifyFollow error:", error);
  }
}

/**
 * Notify all followers of a streamer that they went live.
 * "X is now live: {streamTitle}" with a link to /stream/username.
 */
export async function notifyStreamLive(streamerId: string): Promise<void> {
  try {
    const streamer = await prisma.user.findUnique({
      where: { id: streamerId },
      select: {
        displayName: true,
        username: true,
        streams: {
          where: { isLive: true },
          select: { title: true },
          orderBy: { startedAt: "desc" },
          take: 1,
        },
      },
    });

    if (!streamer) return;

    const name = streamer.displayName ?? streamer.username ?? "Someone";
    const streamTitle = streamer.streams[0]?.title ?? "Untitled Stream";
    const link = streamer.username ? `/stream/${streamer.username}` : null;

    // Find all followers of this streamer
    const followers = await prisma.follow.findMany({
      where: { followingId: streamerId },
      select: { followerId: true },
    });

    if (followers.length === 0) return;

    // Batch create notifications for all followers
    await prisma.notification.createMany({
      data: followers.map((f) => ({
        userId: f.followerId,
        type: "stream_live",
        title: `${name} is now live: ${streamTitle}`,
        link,
      })),
    });
  } catch (error) {
    console.error("notifyStreamLive error:", error);
  }
}

/**
 * Create a system notification for a specific user.
 */
export async function notifySystem(
  userId: string,
  title: string,
  body: string
): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type: "system",
        title,
        body,
      },
    });
  } catch (error) {
    console.error("notifySystem error:", error);
  }
}
