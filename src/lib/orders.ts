import "server-only";
import { createServiceClient } from "./supabase/clients";
import { transactionSummary, verifyTransaction } from "./paystack";
import { toProduct } from "./products";
import type { Order } from "./types";

export type ConfirmResult = "paid" | "already_paid" | "amount_mismatch" | "not_found" | "not_successful";

/**
 * Asks Paystack whether a payment really succeeded, then marks the order paid and
 * reduces stock in one database transaction. Safe to call more than once for the same
 * reference (the confirmation page and the webhook both call it).
 */
export async function confirmPayment(reference: string): Promise<ConfirmResult> {
  const tx = await verifyTransaction(reference);
  if (tx.status !== "success") return "not_successful";

  const { data, error } = await createServiceClient().rpc("mark_order_paid", {
    p_reference: reference,
    p_amount_kobo: tx.amount,
    p_currency: tx.currency,
    p_transaction: transactionSummary(tx),
  });
  if (error) throw new Error(`mark_order_paid failed: ${error.message}`);
  return data as ConfirmResult;
}

export async function getOrderByReference(reference: string): Promise<Order | null> {
  const { data, error } = await createServiceClient()
    .from("orders")
    .select("*, order_items(*)")
    .eq("reference", reference)
    .maybeSingle();
  if (error) throw new Error(`Could not load order: ${error.message}`);
  return (data as Order | null) ?? null;
}

/** Fresh (uncached) product rows for pricing a checkout. */
export async function getProductsForCheckout(ids: string[]) {
  const { data, error } = await createServiceClient()
    .from("products")
    .select("*")
    .in("id", ids);
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data ?? []).map(toProduct);
}
