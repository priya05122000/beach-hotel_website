import type { MetadataRoute } from "next";
import { getBlogList } from "@/src/service/blogs";
import { getRoomsData } from "@/src/service/rooms";
import { getFacilitiesData } from "@/src/service/facilities";
import { getGalleryData } from "@/src/service/galleries";
import { getNearbyDestinationData } from "@/src/service/nearbyDestination";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://thebeachbay.in";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// <lastmod> must only move when content really changes, so it is never
// `new Date()`. Hand-written pages use the date their copy was last edited
// (bump it when you change the page); CMS-backed pages use the newest
// `updated_at` of the records they render, falling back to the same constant.
const STATIC_LASTMOD = {
  home: "2026-12-02",
  aboutUs: "2026-12-02",
  contactUs: "2026-12-02",
  privacy: "2026-12-02",
  terms: "2026-12-02",
} as const;

type Dated = { updated_at?: string | null; created_at?: string | null };

function newest(items: Dated[], fallback: string): Date {
  let max = 0;
  for (const i of items) {
    const t = Date.parse(i.updated_at ?? i.created_at ?? "");
    if (!Number.isNaN(t) && t > max) max = t;
  }
  return new Date(max || fallback);
}

const uploadUrl = (path: string) =>
  `${API_URL}/uploads/${path.replace(/^\/+/, "")}`;

// A failed CMS call must not break the sitemap: that section just falls back.
async function safeList<T>(p: Promise<{ data: T[] }>): Promise<T[]> {
  try {
    return (await p).data ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blogs, rooms, facilities, galleries, destinations] = await Promise.all([
    safeList(getBlogList()),
    safeList(getRoomsData()),
    safeList(getFacilitiesData()),
    safeList(getGalleryData()),
    safeList(getNearbyDestinationData()),
  ]);

  const publishedBlogs = blogs.filter((b) => b.is_published && b.active !== false);
  const roomImages = rooms
    .flatMap((r) => r.image_url ?? [])
    .filter(Boolean)
    .map(uploadUrl);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: newest([...rooms, ...publishedBlogs], STATIC_LASTMOD.home),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/about-us`,
      lastModified: new Date(STATIC_LASTMOD.aboutUs),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/rooms`,
      lastModified: newest(rooms, STATIC_LASTMOD.home),
      changeFrequency: "weekly",
      priority: 0.9,
      images: roomImages.length ? roomImages : undefined,
    },
    {
      url: `${BASE_URL}/facilities`,
      lastModified: newest(facilities, STATIC_LASTMOD.home),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/gallery`,
      lastModified: newest(galleries, STATIC_LASTMOD.home),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/destinations`,
      lastModified: newest(destinations, STATIC_LASTMOD.home),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: newest(publishedBlogs, STATIC_LASTMOD.home),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact-us`,
      lastModified: new Date(STATIC_LASTMOD.contactUs),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: new Date(STATIC_LASTMOD.privacy),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms-and-conditions`,
      lastModified: new Date(STATIC_LASTMOD.terms),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const blogRoutes: MetadataRoute.Sitemap = publishedBlogs.map((blog) => ({
    url: `${BASE_URL}/blog/${blog.slug}`,
    lastModified: newest([blog], STATIC_LASTMOD.home),
    changeFrequency: "monthly",
    priority: 0.6,
    images: blog.image_url ? [uploadUrl(blog.image_url)] : undefined,
  }));

  return [...staticRoutes, ...blogRoutes];
}
