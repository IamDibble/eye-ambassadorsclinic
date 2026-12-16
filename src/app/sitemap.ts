import type { MetadataRoute } from "next";
import { getActiveProducts } from "@/lib/products";
import { site } from "@/lib/site";
import { CATEGORIES } from "@/lib/types";

const PAGES = ["", "/about", "/services", "/shop", "/vision-hub", "/gallery", "/book", "/contact", "/delivery-returns", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getActiveProducts();
  return [
    ...PAGES.map((path) => ({
      url: `${site.url}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : path === "/shop" ? 0.9 : 0.7,
    })),
    ...CATEGORIES.map((c) => ({ url: `${site.url}/shop/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
