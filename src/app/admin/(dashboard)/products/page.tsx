import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { productImage } from "@/components/ProductCard";
import { requireAdmin } from "@/lib/admin/auth";
import { formatNaira } from "@/lib/format";
import { PRODUCT_COLUMNS, toProduct } from "@/lib/products";
import { CATEGORIES } from "@/lib/types";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <div className="admin-head">
        <h1>Products</h1>
        <Link href="/admin/products/new" className="btn-navy btn-sm">
          Add product
        </Link>
      </div>
      <Suspense fallback={<AdminLoading />}>
        <ProductsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductsList({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("category")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Could not load products: ${error.message}`);
  const products = (data ?? []).map(toProduct);

  const saved = typeof params.saved === "string" ? params.saved : null;
  const deleted = typeof params.deleted === "string" ? params.deleted : null;

  return (
    <>
      {saved && (
        <p className="notice notice-success" role="status" style={{ marginBottom: "1rem" }}>
          Saved “{saved}”. The shop shows the change within a few seconds.
        </p>
      )}
      {deleted !== null && (
        <p className="notice notice-success" role="status" style={{ marginBottom: "1rem" }}>
          Deleted{deleted ? ` “${deleted}”` : ""}.
        </p>
      )}

      {products.length === 0 ? (
        <div className="admin-card">
          <p className="hint">No products yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th aria-label="Photo" />
                <th>Product</th>
                <th>Category</th>
                <th className="num">Price</th>
                <th className="num">Stock</th>
                <th>Shown</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="thumb">
                      <Image src={productImage(p)} alt="" fill sizes="48px" />
                    </div>
                  </td>
                  <td>
                    <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
                    {p.lens_options.length > 0 && (
                      <div className="hint">{p.lens_options.length} lens options</div>
                    )}
                  </td>
                  <td>{CATEGORIES.find((c) => c.slug === p.category)?.short ?? p.category}</td>
                  <td className="num">{formatNaira(p.price)}</td>
                  <td className="num">{p.stock === 0 ? <span className="pill pill-cancelled">Sold out</span> : p.stock}</td>
                  <td>
                    {p.is_active ? <span className="pill pill-active">In shop</span> : <span className="pill">Hidden</span>}{" "}
                    {p.is_featured && <span className="pill pill-pending_payment">Featured</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
