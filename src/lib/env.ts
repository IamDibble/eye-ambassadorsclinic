/** True when the Supabase project keys are set. Without them the site runs as a read-only preview. */
export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Checkout needs Supabase (to store the order) and Paystack (to take payment). */
export function checkoutConfigured() {
  return (
    supabaseConfigured &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
    Boolean(process.env.PAYSTACK_SECRET_KEY)
  );
}
