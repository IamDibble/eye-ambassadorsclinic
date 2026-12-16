import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { ShopAssurance, ShopTabs } from "@/components/ShopParts";
import { getProductsByCategory } from "@/lib/products";
import { CATEGORIES, isCategory } from "@/lib/types";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  if (!c) return {};
  return { title: `Shop ${c.label}`, description: c.blurb };
}

async function CategoryContent({ params }: Pick<PageProps<"/shop/[category]">, "params">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  const c = CATEGORIES.find((x) => x.slug === category)!;
  const products = await getProductsByCategory(category);

  return (
    <>
      <PageHero
        label="Optical Boutique"
        title={c.label}
        lead={c.blurb}
        crumbs={[{ href: "/shop", label: "Shop" }, { label: c.short }]}
      />
      <section className="section">
        <ShopTabs active={category} />
        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>Nothing here just yet</h2>
            <p>We&apos;re adding products to this category soon. Have a look at the rest of the shop.</p>
            <Link href="/shop" className="btn-navy">
              All products
            </Link>
          </div>
        )}
        <ShopAssurance />
      </section>
    </>
  );
}

export default function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  return (
    <Suspense fallback={<PageHero label="Optical Boutique" title="Loading…" crumbs={[{ href: "/shop", label: "Shop" }]} />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
