import { z } from "zod";

export const CreateStreamSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().max(2000).optional(),
  categoryId: z.string().cuid().optional(),
  tags: z.array(z.string().min(1).max(50)).max(10).default([]),
  thumbnailUrl: z.string().url().optional(),
  region: z.enum(["NA", "EU", "ASIA", "OTHER"]).optional(),
});

export type CreateStreamInput = z.infer<typeof CreateStreamSchema>;

export const UpdateStreamSchema = CreateStreamSchema.partial().extend({
  isLive: z.boolean().optional(),
});

export type UpdateStreamInput = z.infer<typeof UpdateStreamSchema>;

export const StreamQuerySchema = z.object({
  category: z.string().optional(),
  tags: z.string().optional(),
  region: z.string().optional(),
  size: z.enum(["small", "medium", "large"]).optional(),
  live: z.enum(["true", "false"]).optional(),
  search: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["viewers", "recent", "trending"]).default("viewers"),
});

export type StreamQuery = z.infer<typeof StreamQuerySchema>;

export const SIZE_RANGES = {
  small: { lt: 100 },
  medium: { gte: 100, lt: 1000 },
  large: { gte: 1000 },
} as const;
