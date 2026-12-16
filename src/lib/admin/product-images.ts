/** Public URL prefix of the "product-images" storage bucket. */
export function productImageBase() {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/product-images/`;
}

/** Product photos may be uploads in our own bucket, or images bundled with the site. */
export function isAllowedProductImage(url: string) {
  if (/^\/(products|images)\/[\w.-]+\.(png|jpe?g|webp)$/.test(url)) return true;
  return productImagePath(url) !== null;
}

/** The object path inside the bucket for one of our uploads, or null for anything else. */
export function productImagePath(url: string) {
  const base = productImageBase();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !url.startsWith(base)) return null;
  const path = url.slice(base.length);
  return /^[\w-]+\.(png|jpe?g|webp)$/.test(path) ? path : null;
}

/** "Lagoon Octagon (Gold)" → "lagoon-octagon-gold" */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}
