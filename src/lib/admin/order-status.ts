import type { OrderStatus } from "@/lib/types";

/**
 * Statuses an admin may move an order to. Payment itself is only ever confirmed by
 * Paystack (via the confirmation page or webhook), never set by hand, so stock and
 * takings always match real payments.
 */
export function allowedStatuses(isPaid: boolean): OrderStatus[] {
  return isPaid
    ? ["paid", "processing", "ready", "shipped", "delivered", "cancelled"]
    : ["pending_payment", "cancelled"];
}
