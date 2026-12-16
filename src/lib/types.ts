export type Category = "frames" | "sunglasses" | "contact-lenses";

export const CATEGORIES: { slug: Category; label: string; short: string; blurb: string }[] = [
  {
    slug: "frames",
    label: "Frames & Prescription Glasses",
    short: "Frames",
    blurb:
      "Quality frames for every face and budget. Buy the frame alone or with lenses cut to your prescription.",
  },
  {
    slug: "sunglasses",
    label: "Sunglasses & Blue-Light Glasses",
    short: "Sun & Blue-Light",
    blurb: "UV-protective sunglasses and blue-light screen glasses, ready to wear and shipped nationwide.",
  },
  {
    slug: "contact-lenses",
    label: "Contact Lenses",
    short: "Contact Lenses",
    blurb:
      "Daily, monthly and toric lenses. A valid prescription is required — upload yours at checkout or book a fitting.",
  },
];

export function categoryLabel(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((c) => c.slug === value);
}

/** An add-on the customer picks on the product page, e.g. "Single-vision lenses". */
export type LensOption = {
  name: string;
  /** Extra cost in naira on top of the product price. */
  price: number;
  /** Choosing this option means the order needs the customer's prescription. */
  rx: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  /** Whole naira. */
  price: number;
  compare_at_price: number | null;
  images: string[];
  lens_options: LensOption[];
  requires_prescription: boolean;
  stock: number;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
};

export type DeliveryMethod = "pickup" | "lagos" | "nationwide";

export type PrescriptionMode = "upload" | "on-file" | "book-test";

/** Shop order references, e.g. EA-261216-1A2B3C4D (also used as the Paystack reference). */
export const ORDER_REFERENCE = /^EA-\d{6}-[0-9A-F]{8}$/;

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "ready"
  | "shipped"
  | "delivered"
  | "cancelled";

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending_payment", label: "Awaiting payment" },
  { value: "paid", label: "Paid — new" },
  { value: "processing", label: "Processing" },
  { value: "ready", label: "Ready for pickup" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered / collected" },
  { value: "cancelled", label: "Cancelled" },
];

export function orderStatusLabel(status: string) {
  return ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export type OrderItem = {
  id: string;
  product_id: string | null;
  product_name: string;
  option_name: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  needs_prescription: boolean;
};

export type Order = {
  id: string;
  reference: string;
  status: OrderStatus;
  customer_name: string;
  email: string;
  phone: string;
  delivery_method: DeliveryMethod;
  address: string | null;
  city: string | null;
  state: string | null;
  notes: string | null;
  prescription_mode: PrescriptionMode | null;
  prescription_path: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  paid_at: string | null;
  created_at: string;
  order_items?: OrderItem[];
};
