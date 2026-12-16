"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser client that shares the admin's login cookies. Used only to upload product
 * photos straight to Supabase Storage (storage policies allow admins only), which avoids
 * hosting platforms' request-size limits on server actions.
 */
export function createBrowserSupabase() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
