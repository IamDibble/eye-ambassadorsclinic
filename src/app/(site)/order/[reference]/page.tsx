import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClearCart } from "@/components/ClearCart";
import { WhatsAppIcon } from "@/components/Icons";
import { deliveryOption } from "@/lib/delivery";
import { checkoutConfigured } from "@/lib/env";
import { formatNaira } from "@/lib/format";
import { confirmPayment, getOrderByReference } from "@/lib/orders";
import { site, whatsappLink } from "@/lib/site";
import { ORDER_REFERENCE } from "@/lib/types";

export const metadata: Metadata = {
  title: "Your Order",
  robots: { index: false },
};

async function OrderStatus({ params }: Pick<PageProps<"/order/[reference]">, "params">) {
  const { reference } = await params;
  if (!checkoutConfigured() || !ORDER_REFERENCE.test(reference)) notFound();

  const order = await getOrderByReference(reference);
  if (!order) notFound();

  // Paystack redirects here after payment. Confirm with Paystack directly rather than
  // trusting the redirect; the webhook does the same thing in the background.
  // (Use the result rather than reading the order again: identical reads within one
  // render are memoised by Next.js and would return the pre-payment copy.)
  let paid = Boolean(order.paid_at);
  if (!paid) {
    try {
      const result = await confirmPayment(reference);
      paid = result === "paid" || result === "already_paid";
    } catch (e) {
      console.error("Payment confirmation failed", e);
    }
  }

  const delivery = deliveryOption(order.delivery_method);
  const message = `Hello Eye Ambassadors, I'm following up on my order ${order.reference}.`;

  if (!paid) {
    return (
      <div className="order-card">
        <div className="order-status-icon pending" aria-hidden>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>
        <h1>Payment not completed</h1>
        <p>
          We haven&apos;t received payment for order <span className="order-ref">{order.reference}</span>. If you closed
          the payment window, your cart is still saved — you can try again. If money left your account, don&apos;t
          worry: contact us with your reference and we&apos;ll sort it out.
        </p>
        <div className="order-actions">
          <Link href="/checkout" className="btn-navy">
            Try again
          </Link>
          <a href={whatsappLink(message)} className="wa-btn" target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            Contact us
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="order-card">
      <ClearCart />
      <div className="order-status-icon" aria-hidden>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>
      <h1>Thank you, {order.customer_name.split(" ")[0]}!</h1>
      <p>
        Your payment was successful and your order is confirmed. We&apos;ll contact you on {order.phone} with updates.
        <br />
        <span className="order-ref">Order {order.reference}</span>
      </p>

      <div className="order-section">
        <h2>Items</h2>
        <ul className="summary-items">
          {order.order_items?.map((item) => (
            <li key={item.id}>
              <span>
                {item.product_name} × {item.quantity}
                {item.option_name && <small>{item.option_name}</small>}
              </span>
              <span>{formatNaira(item.line_total)}</span>
            </li>
          ))}
        </ul>
        <div className="summary-row">
          <span>Subtotal</span>
          <strong>{formatNaira(order.subtotal)}</strong>
        </div>
        <div className="summary-row">
          <span>{delivery.label}</span>
          <strong>{order.delivery_fee === 0 ? "Free" : formatNaira(order.delivery_fee)}</strong>
        </div>
        <div className="summary-row summary-total">
          <span>Total paid</span>
          <strong>{formatNaira(order.total)}</strong>
        </div>
      </div>

      <div className="order-section">
        <h2>What happens next</h2>
        <div className="notice">
          {order.delivery_method === "pickup"
            ? `We'll call you when your order is ready to collect from ${site.address.line1}, ${site.address.line2}, Epe.`
            : `We'll prepare your order and send it to ${[order.address, order.city, order.state].filter(Boolean).join(", ")}.`}
          {order.prescription_mode === "book-test" &&
            " We'll also call you to book your eye test — prescription lenses are made after your test."}
          {order.prescription_mode === "on-file" &&
            " We'll use the prescription from your recent eye test at the clinic and contact you if anything needs checking."}
          {order.prescription_mode === "upload" &&
            " Our clinical team will review the prescription you uploaded before making your lenses."}
        </div>
      </div>

      <div className="order-actions">
        <Link href="/shop" className="btn-navy">
          Continue shopping
        </Link>
        <a href={whatsappLink(message)} className="wa-btn" target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          Questions? WhatsApp us
        </a>
      </div>
    </div>
  );
}

export default function OrderPage({ params }: PageProps<"/order/[reference]">) {
  return (
    <section className="section" style={{ paddingTop: "calc(var(--nav-h) + 3rem)" }}>
      <Suspense
        fallback={
          <div className="order-card">
            <h1>Confirming your payment…</h1>
            <p>This only takes a moment. Please don&apos;t close this page.</p>
          </div>
        }
      >
        <OrderStatus params={params} />
      </Suspense>
    </section>
  );
}
