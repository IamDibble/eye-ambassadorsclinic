import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { PageHero } from "@/components/PageHero";
import { checkoutConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <>
      <PageHero
        title="Checkout"
        crumbs={[
          { href: "/shop", label: "Shop" },
          { href: "/cart", label: "Cart" },
          { label: "Checkout" },
        ]}
      />
      <section className="section">
        <CheckoutForm enabled={checkoutConfigured()} />
      </section>
    </>
  );
}
