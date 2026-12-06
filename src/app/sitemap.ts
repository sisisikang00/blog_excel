import type { MetadataRoute } from "next";
import { getAllPublishedPostsForFeed } from "@/lib/posts";
import { SITE_CONFIG } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPublishedPostsForFeed();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_CONFIG.url,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    ...["about", "privacy", "terms", "contact"].map((path) => ({
      url: `${SITE_CONFIG.url}/${path}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    })),
    ...SITE_CONFIG.categories.map((cat) => ({
      url: `${SITE_CONFIG.url}/category/${encodeURIComponent(cat)}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_CONFIG.url}/posts/${encodeURIComponent(post.slug)}`,
    lastModified: new Date(post.updated_at || post.created_at),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...postRoutes];
}
