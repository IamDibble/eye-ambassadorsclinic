import { deliveryOption } from "./delivery";
import type { DeliveryMethod, LensOption, Product } from "./types";

export type CartLineInput = {
  productId: string;
  option: string | null;
  quantity: number;
};

export type PricedLine = {
  product_id: string;
  product_name: string;
  option_name: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  needs_prescription: boolean;
};

export type PricedOrder = {
  lines: PricedLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  needsPrescription: boolean;
};

export const MAX_QTY_PER_LINE = 10;

export class PricingError extends Error {}

/**
 * Prices a cart from the database copy of each product. Never trust prices sent by
 * the browser: this is the only place an order total is computed.
 */
export function priceOrder(
  cart: CartLineInput[],
  products: Product[],
  delivery: DeliveryMethod,
): PricedOrder {
  if (cart.length === 0) throw new PricingError("Your cart is empty.");

  const byId = new Map(products.map((p) => [p.id, p]));
  const merged = new Map<string, CartLineInput>();
  for (const line of cart) {
    const qty = Math.floor(Number(line.quantity));
    if (!Number.isFinite(qty) || qty < 1) throw new PricingError("Invalid quantity in cart.");
    const key = `${line.productId}::${line.option ?? ""}`;
    const prev = merged.get(key);
    merged.set(key, { ...line, quantity: (prev?.quantity ?? 0) + qty });
  }

  const qtyByProduct = new Map<string, number>();
  const lines: PricedLine[] = [];

  for (const line of merged.values()) {
    const product = byId.get(line.productId);
    if (!product || !product.is_active) {
      throw new PricingError("An item in your cart is no longer available. Please review your cart.");
    }
    if (line.quantity > MAX_QTY_PER_LINE) {
      throw new PricingError(`You can order at most ${MAX_QTY_PER_LINE} of "${product.name}" at once.`);
    }

    let optionPrice = 0;
    let optionRx = false;
    let optionName: string | null = null;
    if (product.lens_options.length > 0) {
      const option = product.lens_options.find((o) => o.name === line.option);
      if (!option) {
        throw new PricingError(`Please choose a lens option for "${product.name}".`);
      }
      optionPrice = option.price;
      optionRx = option.rx;
      optionName = option.name;
    } else if (line.option) {
      throw new PricingError(`"${product.name}" has no lens options. Please remove it and add it again.`);
    }

    const total = (qtyByProduct.get(product.id) ?? 0) + line.quantity;
    qtyByProduct.set(product.id, total);
    if (total > product.stock) {
      throw new PricingError(
        product.stock <= 0
          ? `"${product.name}" is out of stock.`
          : `Only ${product.stock} of "${product.name}" left in stock.`,
      );
    }

    const unit = product.price + optionPrice;
    lines.push({
      product_id: product.id,
      product_name: product.name,
      option_name: optionName,
      unit_price: unit,
      quantity: line.quantity,
      line_total: unit * line.quantity,
      needs_prescription: product.requires_prescription || optionRx,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.line_total, 0);
  const deliveryFee = deliveryOption(delivery).fee;
  return {
    lines,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    needsPrescription: lines.some((l) => l.needs_prescription),
  };
}

/** Parses the admin's "Name | price | rx" lines into lens options. */
export function parseLensOptions(text: string): LensOption[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line, i) => {
      const [name, price = "0", flag = ""] = line.split("|").map((s) => s.trim());
      const amount = Number(price.replace(/[₦,\s]/g, ""));
      if (!name || !Number.isFinite(amount) || amount < 0) {
        throw new PricingError(`Lens option line ${i + 1} should look like "Name | 15000 | rx".`);
      }
      return { name, price: Math.round(amount), rx: flag.toLowerCase() === "rx" };
    });
}

export function formatLensOptions(options: LensOption[]) {
  return options.map((o) => `${o.name} | ${o.price}${o.rx ? " | rx" : ""}`).join("\n");
}

