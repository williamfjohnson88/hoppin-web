import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db/prisma";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://hoppin.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // --- Static pages ---
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/tags`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];

  // --- Dynamic: categories ---
  let categoryPages: MetadataRoute.Sitemap = [];
  try {
    const categories = await prisma.category.findMany({
      select: { slug: true, createdAt: true },
    });
    categoryPages = categories.map((cat) => ({
      url: `${BASE_URL}/category/${cat.slug}`,
      lastModified: cat.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch {
    // Database unavailable during build — skip dynamic pages
  }

  // --- Dynamic: active creators ---
  let creatorPages: MetadataRoute.Sitemap = [];
  try {
    const creators = await prisma.user.findMany({
      where: {
        role: "CREATOR",
        username: { not: null },
        bannedAt: null,
      },
      select: { username: true, updatedAt: true },
      take: 5000, // cap for sitemap size
    });
    creatorPages = creators
      .filter((c) => c.username !== null)
      .map((creator) => ({
        url: `${BASE_URL}/creator/${creator.username}`,
        lastModified: creator.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.5,
      }));
  } catch {
    // Database unavailable during build — skip dynamic pages
  }

  return [...staticPages, ...categoryPages, ...creatorPages];
}
