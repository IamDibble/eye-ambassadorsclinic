"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { startCheckout, type CheckoutState } from "@/app/(site)/checkout/actions";
import { useCart } from "@/lib/cart-store";
import { DELIVERY_OPTIONS, NIGERIAN_STATES } from "@/lib/delivery";
import { formatNaira } from "@/lib/format";
import { shrinkImage } from "@/lib/shrink-image";
import type { DeliveryMethod } from "@/lib/types";
import { LockIcon } from "./Icons";

/** Matches the server's limit, and stays under hosting platforms' ~4.5 MB request cap. */
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function CheckoutForm({ enabled }: { enabled: boolean }) {
  const { items, subtotal } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, {});
  const [delivery, setDelivery] = useState<DeliveryMethod>("pickup");
  const [rxMode, setRxMode] = useState<string>("");
  const [preparing, setPreparing] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const option = DELIVERY_OPTIONS.find((d) => d.value === delivery)!;
  const needsRx = items.some((i) => i.needsPrescription);
  const fe = state.fieldErrors ?? {};

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Add something to your cart before checking out.</p>
        <Link href="/shop" className="btn-navy">
          Go to the shop
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set(
      "cart",
      JSON.stringify(items.map((i) => ({ productId: i.productId, option: i.option, quantity: i.quantity }))),
    );

    setFileError(null);
    const file = data.get("prescription");
    if (file instanceof File && file.size > 0) {
      setPreparing(true);
      const small = await shrinkImage(file);
      setPreparing(false);
      if (small.size > MAX_UPLOAD_BYTES) {
        setFileError("This file is larger than 4 MB. Please upload a photo of your prescription or a smaller PDF.");
        return;
      }
      data.set("prescription", small);
    }

    // Submitting through a transition (rather than <form action>) keeps the fields filled
    // in if the server sends back an error.
    startTransition(() => action(data));
  }

  const err = (name: string) =>
    fe[name] ? (
      <span className="field-error" id={`${name}-error`}>
        {fe[name]}
      </span>
    ) : null;
  const invalid = (name: string) =>
    fe[name] ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};

  return (
    <form className="checkout-layout" onSubmit={onSubmit} noValidate>
      <div className="form">
        {!enabled && (
          <p className="notice notice-gold">
            <strong>Preview mode:</strong> online payments aren&apos;t switched on for this site yet, so orders
            can&apos;t be placed. To order now, please <Link href="/contact" className="text-link">contact the clinic</Link>.
          </p>
        )}
        {state.error && (
          <p className="notice notice-error" role="alert">
            {state.error}
          </p>
        )}

        <section className="form-section">
          <h2>Your details</h2>
          <div className="form-group">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" autoComplete="name" required {...invalid("name")} />
            {err("name")}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required {...invalid("email")} />
              {err("email")}
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="0803 000 0000" required {...invalid("phone")} />
              {err("phone")}
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Delivery</h2>
          <div className="option-list" role="radiogroup" aria-label="Delivery method">
            {DELIVERY_OPTIONS.map((d) => (
              <label className="option" key={d.value}>
                <input
                  type="radio"
                  name="delivery"
                  value={d.value}
                  checked={delivery === d.value}
                  onChange={() => setDelivery(d.value)}
                />
                <span className="option-body">
                  <span className="option-title">{d.label}</span>
                  <span className="option-note">{d.detail}</span>
                </span>
                <span className="option-price">{d.fee === 0 ? "Free" : formatNaira(d.fee)}</span>
              </label>
            ))}
          </div>
          {option.needsAddress && (
            <>
              <div className="form-group">
                <label htmlFor="address">Delivery address</label>
                <input id="address" name="address" type="text" autoComplete="street-address" {...invalid("address")} />
                {err("address")}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">Town / City</label>
                  <input id="city" name="city" type="text" autoComplete="address-level2" {...invalid("city")} />
                  {err("city")}
                </div>
                <div className="form-group">
                  <label htmlFor="state">State</label>
                  <select
                    id="state"
                    name="state"
                    defaultValue={delivery === "lagos" ? "Lagos" : ""}
                    key={delivery}
                    {...invalid("state")}
                  >
                    <option value="">Choose state</option>
                    {NIGERIAN_STATES.filter((s) => (delivery === "lagos" ? s === "Lagos" : true)).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  {err("state")}
                </div>
              </div>
            </>
          )}
        </section>

        {needsRx && (
          <section className="form-section">
            <h2>Prescription</h2>
            <p>Some items in your order are made to your prescription. How would you like to provide it?</p>
            <div className="option-list" role="radiogroup" aria-label="Prescription">
              <label className="option">
                <input type="radio" name="rxMode" value="upload" checked={rxMode === "upload"} onChange={() => setRxMode("upload")} />
                <span className="option-body">
                  <span className="option-title">Upload my prescription</span>
                  <span className="option-note">A clear photo or PDF, issued within the last 2 years.</span>
                </span>
              </label>
              <label className="option">
                <input type="radio" name="rxMode" value="on-file" checked={rxMode === "on-file"} onChange={() => setRxMode("on-file")} />
                <span className="option-body">
                  <span className="option-title">Use my record at Eye Ambassadors</span>
                  <span className="option-note">I had an eye test at the clinic recently.</span>
                </span>
              </label>
              <label className="option">
                <input type="radio" name="rxMode" value="book-test" checked={rxMode === "book-test"} onChange={() => setRxMode("book-test")} />
                <span className="option-body">
                  <span className="option-title">I&apos;ll come in for an eye test first</span>
                  <span className="option-note">We&apos;ll call to book you in. Lenses are made after your test.</span>
                </span>
              </label>
            </div>
            {err("rxMode")}
            {rxMode === "upload" && (
              <div className="form-group">
                <label htmlFor="prescription">Prescription file</label>
                <input
                  id="prescription"
                  name="prescription"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={() => setFileError(null)}
                  {...(fileError ? { "aria-invalid": true as const, "aria-describedby": "prescription-error" } : invalid("prescription"))}
                />
                <span className="hint">
                  A photo (JPG, PNG, WebP) or a PDF up to 4 MB. Only our clinical team can see it.
                </span>
                {fileError ? (
                  <span className="field-error" id="prescription-error">
                    {fileError}
                  </span>
                ) : (
                  err("prescription")
                )}
              </div>
            )}
          </section>
        )}

        <section className="form-section">
          <div className="form-group">
            <label htmlFor="notes">Order notes (optional)</label>
            <textarea id="notes" name="notes" placeholder="Anything we should know — e.g. frame size, delivery instructions." />
          </div>
          <label className="checkbox">
            <input type="checkbox" name="agree" required {...invalid("agree")} />
            <span>
              I agree to the{" "}
              <Link href="/delivery-returns" className="text-link" target="_blank">
                delivery &amp; returns policy
              </Link>
              .
            </span>
          </label>
          {err("agree")}
        </section>
      </div>

      <aside className="summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <ul className="summary-items">
          {items.map((i) => (
            <li key={i.key}>
              <span>
                {i.name} × {i.quantity}
                {i.option && <small>{i.option}</small>}
              </span>
              <span>{formatNaira(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="summary-row">
          <span>Subtotal</span>
          <strong>{formatNaira(subtotal)}</strong>
        </div>
        <div className="summary-row">
          <span>{option.label}</span>
          <strong>{option.fee === 0 ? "Free" : formatNaira(option.fee)}</strong>
        </div>
        <div className="summary-row summary-total">
          <span>Total</span>
          <strong>{formatNaira(subtotal + option.fee)}</strong>
        </div>
        <button type="submit" className="btn-navy" disabled={!enabled || pending || preparing}>
          {preparing ? "Preparing your prescription…" : pending ? "Connecting to Paystack…" : `Pay ${formatNaira(subtotal + option.fee)} with Paystack`}
        </button>
        <p className="paystack-note">
          <LockIcon size={14} /> Secured by Paystack · card, transfer, USSD
        </p>
        <p className="hint" style={{ marginTop: "0.8rem", textAlign: "center" }}>
          Prices and stock are confirmed when you pay.
        </p>
      </aside>
    </form>
  );
}
