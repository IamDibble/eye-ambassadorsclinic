import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import { supabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <>
      <p className="hint" style={{ marginBottom: "0.6rem" }}>
        <Link href="/admin/products" className="text-link">
          ← All products
        </Link>
      </p>
      <div className="admin-head">
        <h1>Add product</h1>
      </div>
      <Suspense fallback={<AdminLoading />}>
        <NewProduct />
      </Suspense>
    </>
  );
}

async function NewProduct() {
  await requireAdmin();
  return <ProductForm uploadsEnabled={supabaseConfigured} />;
}
