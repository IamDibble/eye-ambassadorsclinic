"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DELIVERY_OPTIONS, deliveryOption } from "@/lib/delivery";
import { checkoutConfigured } from "@/lib/env";
import { getProductsForCheckout } from "@/lib/orders";
import { initializeTransaction } from "@/lib/paystack";
import { PricingError, priceOrder } from "@/lib/pricing";
import { createServiceClient } from "@/lib/supabase/clients";

export type CheckoutState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
};

// Photos are shrunk in the browser first; this also keeps requests under hosting limits.
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const FILE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

const cartSchema = z
  .array(
    z.object({
      productId: z.guid(),
      option: z.string().max(120).nullable(),
      quantity: z.number().int().min(1).max(100),
    }),
  )
  .min(1, "Your cart is empty.")
  .max(30, "Too many different items in one order.");

const formSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name.").max(120),
    email: z.email("Please enter a valid email address.").max(200),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s-]{10,16}$/, "Please enter a valid phone number, e.g. 0803 000 0000."),
    delivery: z.enum(DELIVERY_OPTIONS.map((d) => d.value) as ["pickup", "lagos", "nationwide"]),
    address: z.string().trim().max(300).optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(60).optional(),
    notes: z.string().trim().max(1000).optional(),
    rxMode: z.enum(["upload", "on-file", "book-test"]).optional(),
    agree: z.literal("on", { error: "Please accept the delivery & returns policy." }),
  })
  .superRefine((v, ctx) => {
    if (deliveryOption(v.delivery).needsAddress) {
      if (!v.address || v.address.length < 5)
        ctx.addIssue({ code: "custom", path: ["address"], message: "Please enter your delivery address." });
      if (!v.city) ctx.addIssue({ code: "custom", path: ["city"], message: "Please enter your town or city." });
      if (!v.state) ctx.addIssue({ code: "custom", path: ["state"], message: "Please choose your state." });
    }
  });

function makeReference() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `EA-${ymd}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

export async function startCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  if (!checkoutConfigured()) {
    return { error: "Online payment isn't switched on yet. Please contact the clinic to order." };
  }

  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  const parsed = formSchema.safeParse({
    name: str("name"),
    email: str("email"),
    phone: str("phone"),
    delivery: str("delivery"),
    address: str("address"),
    city: str("city"),
    state: str("state"),
    notes: str("notes"),
    rxMode: str("rxMode"),
    agree: str("agree"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Please check the highlighted fields.", fieldErrors };
  }
  const form = parsed.data;

  let cartInput: z.infer<typeof cartSchema>;
  try {
    cartInput = cartSchema.parse(JSON.parse(str("cart") ?? "[]"));
  } catch {
    return { error: "We couldn't read your cart. Please refresh the page and try again." };
  }

  let priced;
  try {
    const products = await getProductsForCheckout([...new Set(cartInput.map((l) => l.productId))]);
    priced = priceOrder(cartInput, products, form.delivery);
  } catch (e) {
    if (e instanceof PricingError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong preparing your order. Please try again." };
  }

  // Prescription items need a prescription route; uploads are checked before anything is saved.
  let file: File | null = null;
  if (priced.needsPrescription) {
    if (!form.rxMode) {
      return { error: "Please tell us how you'll provide your prescription.", fieldErrors: { rxMode: "Required" } };
    }
    if (form.rxMode === "upload") {
      const f = formData.get("prescription");
      if (!(f instanceof File) || f.size === 0) {
        return { error: "Please upload your prescription.", fieldErrors: { prescription: "Please choose a file." } };
      }
      if (!FILE_TYPES[f.type]) {
        return { error: "Prescription must be a photo (JPG, PNG, WebP) or a PDF.", fieldErrors: { prescription: "Unsupported file type." } };
      }
      if (f.size > MAX_FILE_BYTES) {
        return { error: "Prescription file must be 4 MB or smaller.", fieldErrors: { prescription: "File too large." } };
      }
      file = f;
    }
  }

  const supabase = createServiceClient();
  const reference = makeReference();
  const needsAddress = deliveryOption(form.delivery).needsAddress;

  let prescriptionPath: string | null = null;
  if (file) {
    prescriptionPath = `${reference}/prescription.${FILE_TYPES[file.type]}`;
    const { error } = await supabase.storage
      .from("prescriptions")
      .upload(prescriptionPath, file, { contentType: file.type, upsert: false });
    if (error) {
      console.error("Prescription upload failed", error);
      return { error: "We couldn't upload your prescription. Please try again or choose another option." };
    }
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      reference,
      customer_name: form.name,
      email: form.email.toLowerCase(),
      phone: form.phone,
      delivery_method: form.delivery,
      address: needsAddress ? form.address : null,
      city: needsAddress ? form.city : null,
      state: needsAddress ? form.state : null,
      notes: form.notes ?? null,
      prescription_mode: priced.needsPrescription ? form.rxMode : null,
      prescription_path: prescriptionPath,
      subtotal: priced.subtotal,
      delivery_fee: priced.deliveryFee,
      total: priced.total,
    })
    .select("id")
    .single();
  if (orderError || !order) {
    console.error("Order insert failed", orderError);
    return { error: "We couldn't save your order. Please try again." };
  }

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(priced.lines.map((l) => ({ ...l, order_id: order.id })));
  if (itemsError) {
    console.error("Order items insert failed", itemsError);
    await supabase.from("orders").delete().eq("id", order.id);
    return { error: "We couldn't save your order. Please try again." };
  }

  let authorizationUrl: string;
  try {
    const tx = await initializeTransaction({
      email: form.email,
      amountKobo: priced.total * 100,
      reference,
      callbackUrl: `${await siteOrigin()}/order/${reference}`,
      metadata: {
        order_id: order.id,
        customer_name: form.name,
        phone: form.phone,
        cancel_action: `${await siteOrigin()}/checkout`,
      },
    });
    authorizationUrl = tx.authorization_url;
  } catch (e) {
    console.error(e);
    return { error: "We couldn't connect to Paystack. Please try again in a moment." };
  }

  redirect(authorizationUrl);
}
