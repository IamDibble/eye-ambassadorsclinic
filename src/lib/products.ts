import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { DEMO_PRODUCTS } from "./demo-products";
import { supabaseConfigured } from "./env";
import { createPublicClient } from "./supabase/clients";
import type { Category, LensOption, Product } from "./types";

export const PRODUCT_COLUMNS =
  "id, slug, name, category, description, price, compare_at_price, images, lens_options, requires_prescription, stock, is_active, is_featured, sort_order";

/** Coerces a database row into a Product (jsonb and nullable columns included). */
export function toProduct(row: Record<string, unknown>): Product {
  const lens = Array.isArray(row.lens_options) ? (row.lens_options as LensOption[]) : [];
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: row.category as Category,
    description: String(row.description ?? ""),
    price: Number(row.price),
    compare_at_price: row.compare_at_price == null ? null : Number(row.compare_at_price),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    lens_options: lens.map((o) => ({ name: String(o.name), price: Number(o.price) || 0, rx: Boolean(o.rx) })),
    requires_prescription: Boolean(row.requires_prescription),
    stock: Number(row.stock ?? 0),
    is_active: Boolean(row.is_active),
    is_featured: Boolean(row.is_featured),
    sort_order: Number(row.sort_order ?? 100),
  };
}

/**
 * Every product shown in the shop. Cached and tagged "products": admin edits and paid
 * orders (which change stock) revalidate the tag, so pages stay fast but up to date.
 */
export async function getActiveProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!supabaseConfigured) return DEMO_PRODUCTS;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data ?? []).map(toProduct);
}

export async function getProductsByCategory(category: Category) {
  return (await getActiveProducts()).filter((p) => p.category === category);
}

export async function getFeaturedProducts(limit = 4) {
  const all = await getActiveProducts();
  const featured = all.filter((p) => p.is_featured);
  return (featured.length > 0 ? featured : all).slice(0, limit);
}

export async function getProductBySlug(slug: string) {
  return (await getActiveProducts()).find((p) => p.slug === slug) ?? null;
}
