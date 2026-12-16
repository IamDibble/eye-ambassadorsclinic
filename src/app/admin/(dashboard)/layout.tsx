import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "@/components/NavLink";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="admin-brand">
          <Image src="/logo.png" alt="" width={36} height={36} />
          Shop admin
        </Link>
        <ul className="admin-nav">
          <li>
            <NavLink href="/admin" exact>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink href="/admin/orders">Orders</NavLink>
          </li>
          <li>
            <NavLink href="/admin/products">Products</NavLink>
          </li>
        </ul>
        <div className="admin-side-foot">
          <Suspense fallback={null}>
            <SignedInAs />
          </Suspense>
          <Link href="/shop" target="_blank" rel="noopener">
            View shop ↗
          </Link>
          <form action={signOut}>
            <button type="submit">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="admin-main" id="main">
        {children}
      </main>
    </div>
  );
}

async function SignedInAs() {
  const { admin } = await requireAdmin();
  return <span title="Signed in">{admin.email}</span>;
}
