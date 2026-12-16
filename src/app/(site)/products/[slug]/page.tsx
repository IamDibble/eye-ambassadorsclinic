import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/AddToCart";
import { ProductCard, productImage } from "@/components/ProductCard";
import { ProductImages } from "@/components/ProductImages";
import { formatNaira } from "@/lib/format";
import { getActiveProducts, getProductBySlug } from "@/lib/products";
import { site } from "@/lib/site";
import { CATEGORIES } from "@/lib/types";

export async function generateStaticParams() {
  const products = await getActiveProducts();
  // Cache Components needs at least one param to prerender the route. With an empty
  // catalogue, prerender a placeholder that resolves to the 404 page.
  if (products.length === 0) return [{ slug: "coming-soon" }];
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const description = product.description.slice(0, 160);
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: [productImage(product)] },
  };
}

async function ProductContent({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const category = CATEGORIES.find((c) => c.slug === product.category)!;
  const related = (await getActiveProducts())
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const onSale = product.compare_at_price != null && product.compare_at_price > product.price;
  const stockClass = product.stock <= 0 ? "out" : product.stock <= 3 ? "low" : "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((src) => (src.startsWith("http") ? src : `${site.url}${src}`)),
    category: category.label,
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/products/${product.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="section" style={{ paddingTop: "calc(var(--nav-h) + 2.5rem)" }}>
        <nav aria-label="Breadcrumb" style={{ marginBottom: "1.6rem" }}>
          <ol className="breadcrumb" style={{ color: "var(--muted)" }}>
            <li>
              <Link href="/shop" style={{ color: "var(--muted)" }}>
                Shop
              </Link>
            </li>
            <li>
              <Link href={`/shop/${category.slug}`} style={{ color: "var(--muted)" }}>
                {category.short}
              </Link>
            </li>
            <li aria-current="page" style={{ color: "var(--navy)" }}>
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="product-detail">
          <ProductImages images={product.images} name={product.name} />

          <div>
            <span className="product-cat">{category.label}</span>
            <h1 className="pd-title">{product.name}</h1>
            <p className="pd-price">
              {formatNaira(product.price)}
              {onSale && <s>{formatNaira(product.compare_at_price!)}</s>}
            </p>
            <p className={`pd-stock ${stockClass}`} style={{ marginTop: "0.6rem" }}>
              ●{" "}
              {product.stock <= 0
                ? "Out of stock"
                : product.stock <= 3
                  ? `Only ${product.stock} left`
                  : "In stock"}
            </p>
            <p className="pd-desc">{product.description}</p>

            <AddToCart product={product} />

            <div className="pd-meta">
              <p>
                <strong>Delivery:</strong> free pickup at the clinic in Epe, or delivery across Nigeria.{" "}
                <Link href="/delivery-returns" className="text-link">
                  Delivery &amp; returns
                </Link>
              </p>
              <p>
                <strong>Not sure about fit or lenses?</strong>{" "}
                <Link href="/book" className="text-link">
                  Book an eye test
                </Link>{" "}
                or chat with us on WhatsApp before you order.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-off">
          <h2 className="section-title" style={{ marginBottom: "1.6rem" }}>
            You may also like
          </h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense
      fallback={
        <section className="section" style={{ paddingTop: "calc(var(--nav-h) + 2.5rem)", minHeight: "70vh" }}>
          <p className="hint">Loading product…</p>
        </section>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
