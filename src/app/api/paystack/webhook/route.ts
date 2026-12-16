import { revalidateTag } from "next/cache";
import { checkoutConfigured } from "@/lib/env";
import { confirmPayment } from "@/lib/orders";
import { isValidWebhookSignature } from "@/lib/paystack";
import { ORDER_REFERENCE } from "@/lib/types";

/**
 * Paystack → Settings → API Keys & Webhooks → Webhook URL:
 *   https://<your-domain>/api/paystack/webhook
 *
 * Confirms payments even if the customer closes the browser before returning to the site.
 */
export async function POST(request: Request) {
  if (!checkoutConfigured()) return new Response("Not configured", { status: 503 });

  const raw = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!isValidWebhookSignature(raw, signature, process.env.PAYSTACK_SECRET_KEY!)) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad payload", { status: 400 });
  }

  const reference = event.data?.reference;
  // Only shop orders: the clinic may take other payments on the same Paystack account,
  // and those are acknowledged and ignored.
  if (event.event === "charge.success" && reference && ORDER_REFERENCE.test(reference)) {
    try {
      // Re-verifies with Paystack's API before marking anything paid.
      const result = await confirmPayment(reference);
      if (result === "amount_mismatch") {
        console.warn(`Paystack amount mismatch for ${reference}`);
      }
      // Stock changed: refresh cached product pages.
      if (result === "paid") revalidateTag("products", "max");
    } catch (e) {
      console.error("Webhook processing failed", e);
      // Non-2xx makes Paystack retry later.
      return new Response("Retry later", { status: 500 });
    }
  }

  return new Response("OK", { status: 200 });
}
