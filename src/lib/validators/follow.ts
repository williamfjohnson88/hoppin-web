import { z } from "zod";

export const FollowSchema = z.object({
  targetUserId: z.string().cuid("Invalid user ID"),
  action: z.enum(["follow", "unfollow"]),
});

export type FollowInput = z.infer<typeof FollowSchema>;
