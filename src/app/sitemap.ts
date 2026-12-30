import { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");

  // Halaman publik statis
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/lowongan`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/lupa-password`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  try {
    const lowonganList = await prisma.lowongan.findMany({
      where: { isOpen: true },
      select: { id: true, createdAt: true },
      take: 100,
    });

    const lowonganRoutes: MetadataRoute.Sitemap = lowonganList.map((item) => ({
      url: `${baseUrl}/lowongan?id=${item.id}`,
      lastModified: item.createdAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...routes, ...lowonganRoutes];
  } catch {
    return routes;
  }
}
