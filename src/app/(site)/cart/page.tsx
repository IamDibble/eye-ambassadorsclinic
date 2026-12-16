import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <>
      <PageHero title="Your Cart" crumbs={[{ href: "/shop", label: "Shop" }, { label: "Cart" }]} />
      <section className="section">
        <CartView />
      </section>
    </>
  );
}
