import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { DELIVERY_OPTIONS } from "@/lib/delivery";
import { formatNaira } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery & Returns",
  description: "Delivery options, fees, timelines and returns policy for the Eye Ambassadors online shop.",
};

// TODO(client): review this policy with Eye Ambassadors before launch. Paystack also asks
// merchants to publish a refund policy and contact details when activating an account.
export default function DeliveryReturnsPage() {
  return (
    <>
      <PageHero
        label="Shop Policies"
        title="Delivery & Returns"
        crumbs={[{ href: "/shop", label: "Shop" }, { label: "Delivery & Returns" }]}
      />
      <section className="section">
        <div className="prose">
          <h2>Delivery options</h2>
          <ul>
            {DELIVERY_OPTIONS.map((d) => (
              <li key={d.value}>
                <strong>{d.label}</strong> — {d.fee === 0 ? "free" : formatNaira(d.fee)}. {d.detail}
              </li>
            ))}
          </ul>
          <p>
            Ready-to-wear items (sunglasses, blue-light glasses and frames without lenses) are usually dispatched
            within 1–2 working days. Glasses with prescription lenses are made to order and take longer — we will
            tell you the expected date when we confirm your order.
          </p>

          <h2>Prescriptions</h2>
          <p>
            Prescription lenses and contact lenses need a valid prescription. At checkout you can upload a photo of
            your prescription, use a prescription from a recent eye test at our clinic, or book an eye test first. We
            will contact you before making lenses if anything in your prescription is unclear or out of date.
          </p>

          <h2>Payments</h2>
          <p>
            Payments are processed securely by Paystack. We never see or store your card details. Your order is
            confirmed once payment succeeds, and you will see your order reference on screen.
          </p>

          <h2>Returns and exchanges</h2>
          <ul>
            <li>
              Unworn frames, sunglasses and blue-light glasses in their original condition can be returned or exchanged
              within 7 days of delivery or collection.
            </li>
            <li>
              Lenses made to your prescription and opened contact lens packs cannot be returned unless they are faulty
              or we made an error.
            </li>
            <li>
              If an item arrives damaged or incorrect, contact us within 48 hours and we will replace it or refund
              you.
            </li>
            <li>Approved refunds are paid back to the original payment method.</li>
          </ul>

          <h2>Questions?</h2>
          <p>
            Call {site.phones[0].display}, chat on WhatsApp, or visit us at {site.address.line1},{" "}
            {site.address.line2}, {site.address.city}. Please include your order reference.{" "}
            <Link href="/contact" className="text-link">
              Contact details →
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
