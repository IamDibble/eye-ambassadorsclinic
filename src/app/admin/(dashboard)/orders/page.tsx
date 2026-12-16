import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { StatusPill } from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/admin/auth";
import { deliveryOption } from "@/lib/delivery";
import { formatDateTime, formatNaira } from "@/lib/format";
import type { DeliveryMethod, OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };

const PAGE_SIZE = 25;

const FILTERS: { value: string; label: string; statuses: OrderStatus[] }[] = [
  { value: "", label: "All paid", statuses: ["paid", "processing", "ready", "shipped", "delivered"] },
  { value: "open", label: "To fulfil", statuses: ["paid", "processing", "ready"] },
  { value: "shipped", label: "Shipped", statuses: ["shipped"] },
  { value: "delivered", label: "Delivered", statuses: ["delivered"] },
  { value: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
  { value: "unpaid", label: "Unpaid checkouts", statuses: ["pending_payment"] },
];

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <div className="admin-head">
        <h1>Orders</h1>
      </div>
      <Suspense fallback={<AdminLoading />}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

async function OrdersList({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const filter = FILTERS.find((f) => f.value === one(params.status)) ?? FILTERS[0];
  // Keep only characters that are safe inside a PostgREST filter.
  const q = one(params.q).replace(/[^\p{L}\p{N}@.\-+ ]/gu, "").trim().slice(0, 60);
  const page = Math.max(1, Math.min(1000, Number.parseInt(one(params.page), 10) || 1));

  let query = supabase
    .from("orders")
    .select("id, reference, customer_name, email, phone, total, status, delivery_method, created_at", {
      count: "exact",
    })
    .in("status", filter.statuses)
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (q) {
    query = query.or(`reference.ilike.%${q}%,customer_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`);
  }
  const { data: orders, count, error } = await query;
  if (error) throw new Error(`Could not load orders: ${error.message}`);

  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const href = (overrides: Record<string, string | number>) => {
    const sp = new URLSearchParams();
    const merged = { status: filter.value, q, page: 1, ...overrides };
    Object.entries(merged).forEach(([k, v]) => {
      if (v && !(k === "page" && v === 1)) sp.set(k, String(v));
    });
    const s = sp.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <>
      <div className="filters" role="navigation" aria-label="Filter orders">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={href({ status: f.value })}
            className={`btn-sm ${f.value === filter.value ? "btn-navy" : "btn-outline"}`}
            aria-current={f.value === filter.value ? "page" : undefined}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <form className="admin-search" action="/admin/orders" role="search">
        {filter.value && <input type="hidden" name="status" value={filter.value} />}
        <label htmlFor="q" className="sr-only">
          Search orders
        </label>
        <input id="q" name="q" type="search" placeholder="Search by order number, name, email or phone" defaultValue={q} />
        <button type="submit" className="btn-outline btn-sm">
          Search
        </button>
      </form>

      {filter.value === "unpaid" && (
        <p className="notice notice-gold">
          These customers started checkout but didn&apos;t finish paying. No money was taken, so there&apos;s nothing to
          fulfil, but you may want to follow up with them.
        </p>
      )}

      {orders && orders.length > 0 ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Delivery</th>
                <th>Status</th>
                <th className="num">Total</th>
                <th>Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`}>{o.reference}</Link>
                  </td>
                  <td>
                    {o.customer_name}
                    <div className="hint">{o.email}</div>
                  </td>
                  <td>{o.phone}</td>
                  <td>{deliveryOption(o.delivery_method as DeliveryMethod)?.label ?? o.delivery_method}</td>
                  <td>
                    <StatusPill status={o.status} />
                  </td>
                  <td className="num">{formatNaira(o.total)}</td>
                  <td>{formatDateTime(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-card">
          <p className="hint">{q ? `No orders match “${q}”.` : "No orders here yet."}</p>
        </div>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          {page > 1 ? (
            <Link href={href({ page: page - 1 })} className="btn-outline btn-sm">
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="hint">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={href({ page: page + 1 })} className="btn-outline btn-sm">
              Older →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
