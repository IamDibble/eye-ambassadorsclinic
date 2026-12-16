"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseConfigured } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/clients";

export type LoginState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
});

/** Only follow `next` back into the admin area, never to another site. */
function safeNext(next: FormDataEntryValue | null) {
  const path = typeof next === "string" ? next : "";
  return /^\/admin(\/[a-zA-Z0-9\-/]*)?$/.test(path) && path !== "/admin/login" ? path : "/admin";
}

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!supabaseConfigured) {
    return { error: "The admin area isn't connected to Supabase yet. See the README to set it up." };
  }
  const email = String(formData.get("email") ?? "").trim();
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email address and password.", email };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "That email and password don't match an account.", email };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have admin access. Ask the site owner to add it.", email };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  if (supabaseConfigured) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
