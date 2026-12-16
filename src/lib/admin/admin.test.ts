import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { startOfDayLagos, startOfMonthLagos } from "./dates";
import { allowedStatuses } from "./order-status";
import { isAllowedProductImage, productImagePath, slugify } from "./product-images";

describe("slugify", () => {
  it("makes clean web addresses", () => {
    expect(slugify("Lagoon Octagon (Gold)")).toBe("lagoon-octagon-gold");
    expect(slugify("  Café Crème — 2-pack!  ")).toBe("cafe-creme-2-pack");
    expect(slugify("x".repeat(100))).toHaveLength(80);
  });
});

describe("product image URLs", () => {
  const prev = process.env.NEXT_PUBLIC_SUPABASE_URL;
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
  });
  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = prev;
  });

  it("allows our bucket and bundled images only", () => {
    const ours = "https://abc.supabase.co/storage/v1/object/public/product-images/3f1c9a2e-1111-4a4a-8b8b-123456789abc.webp";
    expect(isAllowedProductImage(ours)).toBe(true);
    expect(productImagePath(ours)).toBe("3f1c9a2e-1111-4a4a-8b8b-123456789abc.webp");
    expect(isAllowedProductImage("/products/round-black.png")).toBe(true);
    expect(isAllowedProductImage("https://evil.example/x.png")).toBe(false);
    expect(isAllowedProductImage("https://abc.supabase.co/storage/v1/object/public/prescriptions/x.png")).toBe(false);
    expect(isAllowedProductImage("https://abc.supabase.co/storage/v1/object/public/product-images/../x.png")).toBe(false);
    expect(isAllowedProductImage("javascript:alert(1)")).toBe(false);
  });
});

describe("order status rules", () => {
  it("never lets an admin mark an order as paid by hand", () => {
    expect(allowedStatuses(false)).toEqual(["pending_payment", "cancelled"]);
    expect(allowedStatuses(true)).not.toContain("pending_payment");
  });
});

describe("Lagos dates", () => {
  it("uses Lagos midnight (UTC+1)", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Lagos.
    const now = new Date("2026-12-31T23:30:00Z");
    expect(startOfMonthLagos(now)).toBe("2026-12-31T23:00:00.000Z");
    expect(startOfDayLagos(now)).toBe("2026-12-31T23:00:00.000Z");
    expect(startOfMonthLagos(new Date("2026-12-16T10:00:00Z"))).toBe("2026-11-30T23:00:00.000Z");
  });
});
