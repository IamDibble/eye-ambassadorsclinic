import { describe, expect, it } from "vitest";
import { DEMO_PRODUCTS } from "./demo-products";
import { formatLensOptions, parseLensOptions, priceOrder, PricingError } from "./pricing";
import type { Product } from "./types";

const frame = DEMO_PRODUCTS.find((p) => p.slug === "aina-classic-round")!;
const lenses = DEMO_PRODUCTS.find((p) => p.slug === "daily-disposable-lenses-30")!;
const shades = DEMO_PRODUCTS.find((p) => p.slug === "polarised-aviator")!;
const SV = "Single-vision prescription lenses";

describe("priceOrder", () => {
  it("prices from the product data, not the cart, and adds the delivery fee", () => {
    const order = priceOrder(
      [
        { productId: frame.id, option: SV, quantity: 1 },
        { productId: shades.id, option: null, quantity: 2 },
      ],
      DEMO_PRODUCTS,
      "lagos",
    );
    expect(order.lines[0].unit_price).toBe(28000 + 15000);
    expect(order.lines[1].line_total).toBe(2 * 25000);
    expect(order.subtotal).toBe(43000 + 50000);
    expect(order.deliveryFee).toBe(3500);
    expect(order.total).toBe(93000 + 3500);
  });

  it("flags prescription items: rx lens options and contact lenses", () => {
    const frameOnly = priceOrder([{ productId: frame.id, option: "Frame only (no lenses)", quantity: 1 }], DEMO_PRODUCTS, "pickup");
    expect(frameOnly.needsPrescription).toBe(false);
    const withRx = priceOrder([{ productId: frame.id, option: SV, quantity: 1 }], DEMO_PRODUCTS, "pickup");
    expect(withRx.needsPrescription).toBe(true);
    const contacts = priceOrder([{ productId: lenses.id, option: null, quantity: 1 }], DEMO_PRODUCTS, "pickup");
    expect(contacts.needsPrescription).toBe(true);
    expect(contacts.deliveryFee).toBe(0);
  });

  it("merges duplicate lines and enforces the per-line maximum", () => {
    const merged = priceOrder(
      [
        { productId: shades.id, option: null, quantity: 2 },
        { productId: shades.id, option: null, quantity: 3 },
      ],
      DEMO_PRODUCTS,
      "pickup",
    );
    expect(merged.lines).toHaveLength(1);
    expect(merged.lines[0].quantity).toBe(5);
    expect(() =>
      priceOrder([{ productId: shades.id, option: null, quantity: 11 }], DEMO_PRODUCTS, "pickup"),
    ).toThrow(PricingError);
  });

  it("rejects unknown, hidden or out-of-stock products", () => {
    expect(() => priceOrder([{ productId: "nope", option: null, quantity: 1 }], DEMO_PRODUCTS, "pickup")).toThrow(
      /no longer available/,
    );
    const hidden: Product[] = [{ ...shades, is_active: false }];
    expect(() => priceOrder([{ productId: shades.id, option: null, quantity: 1 }], hidden, "pickup")).toThrow(PricingError);
    const low: Product[] = [{ ...shades, stock: 1 }];
    expect(() => priceOrder([{ productId: shades.id, option: null, quantity: 2 }], low, "pickup")).toThrow(/Only 1/);
  });

  it("counts stock across lens options of the same frame", () => {
    const low: Product[] = [{ ...frame, stock: 2 }];
    expect(() =>
      priceOrder(
        [
          { productId: frame.id, option: SV, quantity: 2 },
          { productId: frame.id, option: "Frame only (no lenses)", quantity: 1 },
        ],
        low,
        "pickup",
      ),
    ).toThrow(/Only 2/);
  });

  it("requires a valid lens option for frames and none for other products", () => {
    expect(() => priceOrder([{ productId: frame.id, option: null, quantity: 1 }], DEMO_PRODUCTS, "pickup")).toThrow(
      /choose a lens option/,
    );
    expect(() =>
      priceOrder([{ productId: frame.id, option: "Free gold lenses", quantity: 1 }], DEMO_PRODUCTS, "pickup"),
    ).toThrow(PricingError);
    expect(() =>
      priceOrder([{ productId: shades.id, option: SV, quantity: 1 }], DEMO_PRODUCTS, "pickup"),
    ).toThrow(PricingError);
  });

  it("rejects bad quantities and empty carts", () => {
    expect(() => priceOrder([], DEMO_PRODUCTS, "pickup")).toThrow(/empty/);
    expect(() => priceOrder([{ productId: shades.id, option: null, quantity: 0 }], DEMO_PRODUCTS, "pickup")).toThrow();
    expect(() => priceOrder([{ productId: shades.id, option: null, quantity: -3 }], DEMO_PRODUCTS, "pickup")).toThrow();
    expect(() =>
      priceOrder([{ productId: shades.id, option: null, quantity: Number.NaN }], DEMO_PRODUCTS, "pickup"),
    ).toThrow();
  });
});

describe("lens option text", () => {
  it("parses the admin format and round-trips", () => {
    const text = "Frame only | 0\nSingle-vision lenses | ₦15,000 | rx\n\n  Blue-light | 22000 | RX  ";
    const options = parseLensOptions(text);
    expect(options).toEqual([
      { name: "Frame only", price: 0, rx: false },
      { name: "Single-vision lenses", price: 15000, rx: true },
      { name: "Blue-light", price: 22000, rx: true },
    ]);
    expect(parseLensOptions(formatLensOptions(options))).toEqual(options);
  });

  it("reports the line that is wrong", () => {
    expect(() => parseLensOptions("Good | 100\nBad | abc")).toThrow(/line 2/);
    expect(() => parseLensOptions("Negative | -5")).toThrow(PricingError);
  });
});
