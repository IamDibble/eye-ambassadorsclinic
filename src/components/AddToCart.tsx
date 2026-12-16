"use client";

import Link from "next/link";
import { useState } from "react";
import { cart } from "@/lib/cart-store";
import { formatNaira } from "@/lib/format";
import { MAX_QTY_PER_LINE } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export function AddToCart({ product }: { product: Product }) {
  const options = product.lens_options;
  const [option, setOption] = useState<string | null>(options[0]?.name ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selected = options.find((o) => o.name === option);
  const unitPrice = product.price + (selected?.price ?? 0);
  const maxQty = Math.max(0, Math.min(product.stock, MAX_QTY_PER_LINE));
  const soldOut = maxQty === 0;
  const needsRx = product.requires_prescription || Boolean(selected?.rx);

  function add() {
    cart.add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? null,
      option,
      unitPrice,
      quantity: qty,
      maxQty,
      needsPrescription: needsRx,
    });
    setAdded(true);
  }

  return (
    <div>
      {options.length > 0 && (
        <fieldset className="fieldset">
          <legend>Lenses</legend>
          <div className="option-list">
            {options.map((o) => (
              <label className="option" key={o.name}>
                <input
                  type="radio"
                  name="lens"
                  value={o.name}
                  checked={option === o.name}
                  onChange={() => {
                    setOption(o.name);
                    setAdded(false);
                  }}
                />
                <span className="option-body">
                  <span className="option-title">{o.name}</span>
                  {o.rx && <span className="option-note">Made to your prescription</span>}
                </span>
                <span className="option-price">{o.price > 0 ? `+ ${formatNaira(o.price)}` : "Included"}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {needsRx && (
        <p className="notice" style={{ marginBottom: "1.2rem" }}>
          This item needs a valid prescription. At checkout you can upload a photo of it, use one from a recent eye
          test at our clinic, or book an eye test first.
        </p>
      )}

      {soldOut ? (
        <p className="notice notice-gold">
          Sold out for now. <Link href="/contact" className="text-link">Contact us</Link> to ask when it&apos;s back.
        </p>
      ) : (
        <div className="buy-row">
          <div className="qty" role="group" aria-label="Quantity">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
              −
            </button>
            <output aria-live="polite">{qty}</output>
            <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity">
              +
            </button>
          </div>
          <button type="button" className="btn-navy" onClick={add}>
            Add to cart · {formatNaira(unitPrice * qty)}
          </button>
        </div>
      )}

      {added && (
        <div className="added-msg notice notice-success" role="status">
          <span>Added to your cart.</span>
          <Link href="/cart" className="btn-navy btn-sm">
            View cart &amp; checkout
          </Link>
          <Link href="/shop" className="text-link">
            Keep shopping
          </Link>
        </div>
      )}
    </div>
  );
}
