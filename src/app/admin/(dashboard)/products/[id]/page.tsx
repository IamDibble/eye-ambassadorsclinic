import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import { supabaseConfigured } from "@/lib/env";
import { PRODUCT_COLUMNS, toProduct } from "@/lib/products";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <>
      <p className="hint" style={{ marginBottom: "0.6rem" }}>
        <Link href="/admin/products" className="text-link">
          ← All products
        </Link>
      </p>
      <Suspense fallback={<AdminLoading />}>
        <EditProduct params={params} />
      </Suspense>
    </>
  );
}

async function EditProduct({ params }: Pick<PageProps<"/admin/products/[id]">, "params">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();

  const { data, error } = await supabase.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the product: ${error.message}`);
  if (!data) notFound();
  const product = toProduct(data);

  return (
    <>
      <div className="admin-head">
        <h1>{product.name}</h1>
        {product.is_active && (
          <Link href={`/products/${product.slug}`} className="btn-outline btn-sm" target="_blank" rel="noopener">
            View in shop ↗
          </Link>
        )}
      </div>
      <ProductForm product={product} uploadsEnabled={supabaseConfigured} />
      <section className="admin-card danger-zone" style={{ marginTop: "2rem" }}>
        <h2>Delete product</h2>
        <p className="hint" style={{ marginBottom: "1rem" }}>
          To stop selling it for a while, untick “Show in the shop” instead. Deleting removes it and its photos for
          good; past orders keep their details.
        </p>
        <DeleteProductButton id={product.id} name={product.name} />
      </section>
    </>
  );
}
