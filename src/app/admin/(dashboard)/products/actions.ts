"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { productImagePath, isAllowedProductImage, slugify } from "@/lib/admin/product-images";
import { parseLensOptions, PricingError } from "@/lib/pricing";

export type ProductFormState = { error?: string; fieldErrors?: Record<string, string> };

const MAX_IMAGES = 8;

/** "₦25,000" → 25000. Empty → null. */
function money(value: FormDataEntryValue | null) {
  const text = String(value ?? "").replace(/[₦,\s]/g, "");
  return text === "" ? null : Number(text);
}

const schema = z.object({
  name: z.string().trim().min(2, "Enter a product name.").max(120, "Keep the name under 120 characters."),
  slug: z
    .string()
    .max(80, "Keep the web address under 80 characters.")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes only."),
  category: z.enum(["frames", "sunglasses", "contact-lenses"], { error: "Choose a category." }),
  description: z.string().trim().max(4000, "Keep the description under 4,000 characters."),
  price: z.number({ error: "Enter a price." }).int("Use whole naira (no kobo).").min(0).max(50_000_000),
  compare_at_price: z.number().int("Use whole naira (no kobo).").min(0).max(50_000_000).nullable(),
  stock: z.number({ error: "Enter how many you have." }).int("Stock must be a whole number.").min(0).max(1_000_000),
  sort_order: z.number().int().min(0).max(100_000),
  is_active: z.boolean(),
  is_featured: z.boolean(),
  requires_prescription: z.boolean(),
});

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const { supabase } = await requireAdmin();

  const rawId = String(formData.get("id") ?? "");
  const id = rawId === "" ? null : z.guid().safeParse(rawId).success ? rawId : undefined;
  if (id === undefined) return { error: "This product couldn't be found. Reload the page and try again." };

  const name = String(formData.get("name") ?? "");
  const parsed = schema.safeParse({
    name,
    slug: String(formData.get("slug") ?? "").trim() || slugify(name),
    category: formData.get("category"),
    description: String(formData.get("description") ?? ""),
    price: money(formData.get("price")) ?? undefined,
    compare_at_price: money(formData.get("compare_at_price")),
    stock: money(formData.get("stock")) ?? undefined,
    sort_order: money(formData.get("sort_order")) ?? 100,
    is_active: formData.get("is_active") === "on",
    is_featured: formData.get("is_featured") === "on",
    requires_prescription: formData.get("requires_prescription") === "on",
  });

  const fieldErrors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
  }

  let lensOptions: ReturnType<typeof parseLensOptions> = [];
  try {
    lensOptions = parseLensOptions(String(formData.get("lens_options") ?? ""));
  } catch (e) {
    if (!(e instanceof PricingError)) throw e;
    fieldErrors.lens_options = e.message;
  }

  let images: string[] = [];
  try {
    const list: unknown = JSON.parse(String(formData.get("images") ?? "[]"));
    if (!Array.isArray(list) || !list.every((u) => typeof u === "string" && isAllowedProductImage(u))) {
      throw new Error();
    }
    images = [...new Set(list as string[])];
  } catch {
    fieldErrors.images = "Something went wrong with the photos. Remove them and upload again.";
  }
  if (images.length > MAX_IMAGES) fieldErrors.images = `Use at most ${MAX_IMAGES} photos.`;

  if (parsed.success && parsed.data.compare_at_price != null && parsed.data.compare_at_price <= parsed.data.price) {
    fieldErrors.compare_at_price = "The “was” price must be higher than the price, or left empty.";
  }

  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const row = { ...parsed.data, lens_options: lensOptions, images };

  // Photos removed from an existing product are deleted from storage after saving.
  let removed: string[] = [];
  if (id) {
    const { data: existing } = await supabase.from("products").select("images").eq("id", id).maybeSingle();
    if (!existing) return { error: "This product no longer exists." };
    removed = ((existing.images as string[]) ?? []).filter((u) => !images.includes(u));
  }

  const { error } = id
    ? await supabase.from("products").update(row).eq("id", id)
    : await supabase.from("products").insert(row);
  if (error) {
    if (error.code === "23505") {
      return {
        error: "Please fix the highlighted fields.",
        fieldErrors: { slug: "Another product already uses this web address. Change it slightly." },
      };
    }
    return { error: `Couldn't save the product: ${error.message}` };
  }

  await removeStoredImages(supabase, removed);
  updateTag("products");
  redirect(`/admin/products?saved=${encodeURIComponent(row.name)}`);
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!z.guid().safeParse(id).success) redirect("/admin/products");

  const { data: existing } = await supabase.from("products").select("name, images").eq("id", id).maybeSingle();
  if (existing) {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error(`Couldn't delete the product: ${error.message}`);
    await removeStoredImages(supabase, (existing.images as string[]) ?? []);
    updateTag("products");
  }
  redirect(`/admin/products?deleted=${encodeURIComponent(existing?.name ?? "")}`);
}

type Supabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

/** Best effort: a leftover photo in storage costs a little space but breaks nothing. */
async function removeStoredImages(supabase: Supabase, urls: string[]) {
  const paths = urls.map(productImagePath).filter((p): p is string => p !== null);
  if (paths.length > 0) await supabase.storage.from("product-images").remove(paths);
}
