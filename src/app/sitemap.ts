import type { MetadataRoute } from "next";
import { BRAND, OCCASION_PAGES } from "@/lib/site";
import { products } from "@/data/products";

import { getPrisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = getPrisma();
  const live: {slug: string; updatedAt?: Date}[] = db ? await db.product.findMany({where:{active:true},select:{slug:true,updatedAt:true}}) : process.env.NODE_ENV === "production" ? [] : products;
  const base = BRAND.domain.replace(/\/$/, "");
  const now = new Date();

  const staticPages = [
    { path: "", priority: 1 },
    { path: "/shop", priority: 0.9 },
    { path: "/occasions", priority: 0.8 },
    { path: "/corporate", priority: 0.8 },
    { path: "/about", priority: 0.5 },
    { path: "/contact", priority: 0.6 },
    { path: "/faq", priority: 0.5 },
    { path: "/track", priority: 0.4 },
    { path: "/policies/terms", priority: 0.3 },
    { path: "/policies/privacy", priority: 0.3 },
    { path: "/policies/refund", priority: 0.4 },
    { path: "/policies/shipping", priority: 0.4 }
  ];

  return [
    ...staticPages.map(p => ({
      url: `${base}${p.path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: p.priority
    })),
    ...OCCASION_PAGES.map(o => ({
      url: `${base}/occasions/${o.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7
    })),
    ...live.map(p => ({
      url: `${base}/product/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7
    }))
  ];
}
