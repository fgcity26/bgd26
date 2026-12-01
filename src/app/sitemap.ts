import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

/**
 * Public sitemap: the shop, order tracking, every published product and every
 * published CMS page. Rebuilt hourly. A database hiccup falls back to the
 * static routes instead of breaking the whole file.
 */
export const revalidate = 3600;

function baseUrl(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl();
  const entries: MetadataRoute.Sitemap = [
    {
      url: new URL("/", base).toString(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: new URL("/shop", base).toString(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: new URL("/track", base).toString(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  try {
    const [products, pages] = await Promise.all([
      prisma.product.findMany({
        where: { status: "ACTIVE", isPublished: true, archivedAt: null },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.sitePage.findMany({
        where: { status: "PUBLISHED", publishedAt: { not: null } },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    for (const product of products) {
      entries.push({
        url: new URL(`/product/${product.slug}`, base).toString(),
        lastModified: product.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    for (const page of pages) {
      entries.push({
        url: new URL(`/p/${page.slug}`, base).toString(),
        lastModified: page.updatedAt,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  } catch (error) {
    console.error("[sitemap] could not list products or pages", error);
  }

  return entries;
}
