import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { supabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="login-wrap">
      <main className="login-card">
        <Image src="/logo.png" alt="" width={56} height={56} priority />
        <h1>Shop admin</h1>
        <p>Sign in to manage products and orders.</p>
        {!supabaseConfigured && (
          <p className="notice notice-gold">
            The admin area isn&apos;t connected to Supabase yet. Add the Supabase keys to the site&apos;s environment
            variables (see the README).
          </p>
        )}
        <Suspense fallback={<LoginForm />}>
          <LoginFromParams searchParams={searchParams} />
        </Suspense>
        <p className="hint" style={{ marginTop: "1.4rem", textAlign: "center" }}>
          <Link href="/" className="text-link">
            ← Back to the website
          </Link>
        </p>
      </main>
    </div>
  );
}

async function LoginFromParams({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  return <LoginForm next={next} denied={params.denied === "1"} />;
}
