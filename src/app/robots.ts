import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = BRAND.domain.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/cart", "/design-system"] }],
    sitemap: `${base}/sitemap.xml`
  };
}
