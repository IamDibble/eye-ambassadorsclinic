"use client";

import Image from "next/image";
import Link from "next/link";
import { cart, useCart } from "@/lib/cart-store";
import { formatNaira } from "@/lib/format";

export function CartView() {
  const { items, subtotal, count } = useCart();

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Browse frames, sunglasses and contact lenses chosen by our optometrist.</p>
        <Link href="/shop" className="btn-navy">
          Start shopping
        </Link>
      </div>
    );
  }

  const needsRx = items.some((i) => i.needsPrescription);

  return (
    <div className="cart-layout">
      <div>
        <ul className="cart-lines" aria-label="Items in your cart">
          {items.map((line) => (
            <li className="cart-line" key={line.key}>
              <div className="cart-line-img">
                <Image src={line.image ?? "/logo.png"} alt="" fill sizes="96px" />
              </div>
              <div>
                <Link href={`/products/${line.slug}`} className="cart-line-name">
                  {line.name}
                </Link>
                {line.option && <p className="cart-line-opt">{line.option}</p>}
                {line.needsPrescription && <p className="cart-line-opt">Prescription required</p>}
                <div className="cart-line-controls">
                  <div className="qty" role="group" aria-label={`Quantity of ${line.name}`}>
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(line.key, line.quantity - 1)}
                      disabled={line.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <output>{line.quantity}</output>
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(line.key, line.quantity + 1)}
                      disabled={line.quantity >= line.maxQty}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button type="button" className="btn-ghost btn-sm" onClick={() => cart.remove(line.key)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="cart-line-price">{formatNaira(line.unitPrice * line.quantity)}</p>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: "1.2rem" }}>
          <Link href="/shop" className="text-link">
            ← Continue shopping
          </Link>
        </p>
      </div>

      <aside className="summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <div className="summary-row">
          <span>Items ({count})</span>
          <strong>{formatNaira(subtotal)}</strong>
        </div>
        <div className="summary-row">
          <span>Delivery</span>
          <span>Calculated at checkout</span>
        </div>
        <div className="summary-row summary-total">
          <span>Subtotal</span>
          <strong>{formatNaira(subtotal)}</strong>
        </div>
        {needsRx && (
          <p className="notice" style={{ marginTop: "1rem" }}>
            Some items need a prescription — you&apos;ll choose how to provide it at checkout.
          </p>
        )}
        <Link href="/checkout" className="btn-navy">
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}
