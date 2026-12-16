"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { allowedStatuses } from "@/lib/admin/order-status";

export type StatusState = { error?: string; saved?: boolean };

const schema = z.object({
  orderId: z.guid(),
  status: z.enum(["pending_payment", "paid", "processing", "ready", "shipped", "delivered", "cancelled"]),
});

export async function updateOrderStatus(_prev: StatusState, formData: FormData): Promise<StatusState> {
  const { supabase } = await requireAdmin();
  const parsed = schema.safeParse({ orderId: formData.get("orderId"), status: formData.get("status") });
  if (!parsed.success) return { error: "Choose a status." };
  const { orderId, status } = parsed.data;

  const { data: order, error: loadError } = await supabase
    .from("orders")
    .select("paid_at")
    .eq("id", orderId)
    .maybeSingle();
  if (loadError) return { error: "Couldn't load the order. Please try again." };
  if (!order) return { error: "Order not found." };

  if (!allowedStatuses(order.paid_at != null).includes(status)) {
    return {
      error:
        order.paid_at == null
          ? "This order hasn't been paid, so it can only be cancelled. Payment is confirmed by Paystack automatically."
          : "A paid order can't be set back to awaiting payment.",
    };
  }

  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  if (error) return { error: "Couldn't save the status. Please try again." };

  refresh();
  return { saved: true };
}
