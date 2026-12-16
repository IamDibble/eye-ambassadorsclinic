import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Anonymous client with no cookies. Safe inside `'use cache'` functions; row-level
 * security only lets it read active products.
 */
export function createPublicClient() {
  return createClient(url(), anonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Client bound to the signed-in admin's session cookies (RLS applies as that user). */
export async function createSessionClient() {
  const cookieStore = await cookies();
  return createServerClient(url(), anonKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. proxy.ts refreshes
          // the session on admin routes, so this is safe to ignore.
        }
      },
    },
  });
}

/**
 * Service-role client that bypasses RLS. Server-only: used for checkout, the Paystack
 * webhook and prescription file access. Never import this from a Client Component.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
  return createClient(url(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
