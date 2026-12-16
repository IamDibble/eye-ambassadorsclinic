import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseConfigured } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/clients";

export type AdminUser = { id: string; email: string };

/**
 * The admin data-access gate. Verifies the login with Supabase Auth (not just the cookie)
 * and checks the admin_users table, then returns a client that acts as that user, so
 * row-level security applies too. Call it at the top of every admin page and action.
 * Memoised per request, so several components can call it without extra round trips.
 */
export const requireAdmin = cache(async () => {
  if (!supabaseConfigured) redirect("/admin/login");

  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error) throw new Error(`Could not check admin access: ${error.message}`);
  if (!isAdmin) redirect("/admin/login?denied=1");

  const admin: AdminUser = { id: user.id, email: user.email ?? "" };
  return { supabase, admin };
});
