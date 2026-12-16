import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { ShopAssurance, ShopTabs } from "@/components/ShopParts";
import { getActiveProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop Glasses, Sunglasses & Contact Lenses",
  description:
    "Buy frames, prescription glasses, sunglasses, blue-light glasses and contact lenses online from Eye Ambassadors Clinic. Secure Paystack checkout and delivery across Nigeria.",
};

export default async function ShopPage() {
  const products = await getActiveProducts();

  return (
    <>
      <PageHero
        label="Optical Boutique"
        title="Shop Eyewear & Lenses"
        lead="Quality frames, sunglasses and contact lenses chosen by our optometrist. Pay securely online and collect in Epe or get delivery anywhere in Nigeria."
        crumbs={[{ label: "Shop" }]}
      />
      <section className="section">
        <ShopTabs active="all" />
        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>New stock is on the way</h2>
            <p>Our online shelves are being filled. In the meantime, visit the clinic or message us on WhatsApp.</p>
            <Link href="/contact" className="btn-navy">
              Contact us
            </Link>
          </div>
        )}
        <ShopAssurance />
      </section>
    </>
  );
}
