"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/actions";

export function LoginForm({ next, denied }: { next?: string; denied?: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const message =
    state.error ?? (denied ? "That account doesn't have admin access. Sign in with an admin account." : null);

  return (
    <form action={action} className="form">
      {message && (
        <p className="notice notice-error" role="alert">
          {message}
        </p>
      )}
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email}
          key={state.email}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button type="submit" className="btn-navy btn-block" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
