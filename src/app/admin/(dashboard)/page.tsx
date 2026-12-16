import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { StatusPill } from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/admin/auth";
import { startOfMonthLagos } from "@/lib/admin/dates";
import { deliveryOption } from "@/lib/delivery";
import { formatDateTime, formatNaira } from "@/lib/format";
import type { DeliveryMethod } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

const LOW_STOCK = 3;

export default function AdminDashboardPage() {
  return (
    <>
      <div className="admin-head">
        <h1>Dashboard</h1>
        <Link href="/admin/products/new" className="btn-navy btn-sm">
          Add product
        </Link>
      </div>
      <Suspense fallback={<AdminLoading />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const { supabase } = await requireAdmin();
  const monthStart = startOfMonthLagos(new Date());

  const [sales, open, live, lowStock, recent] = await Promise.all([
    supabase
      .from("orders")
      .select("total")
      .not("paid_at", "is", null)
      .neq("status", "cancelled")
      .gte("paid_at", monthStart),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["paid", "processing", "ready"]),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("products")
      .select("id, name, stock")
      .eq("is_active", true)
      .lte("stock", LOW_STOCK)
      .order("stock", { ascending: true })
      .limit(10),
    supabase
      .from("orders")
      .select("id, reference, customer_name, total, status, delivery_method, created_at")
      .neq("status", "pending_payment")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);
  for (const r of [sales, open, live, lowStock, recent]) {
    if (r.error) throw new Error(`Could not load the dashboard: ${r.error.message}`);
  }

  const monthTotal = (sales.data ?? []).reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <>
      <div className="kpis">
        <div className="kpi">
          <div className="kpi-lbl">Sales this month</div>
          <div className="kpi-num">{formatNaira(monthTotal)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-lbl">Paid orders this month</div>
          <div className="kpi-num">{sales.data?.length ?? 0}</div>
        </div>
        <div className="kpi">
          <div className="kpi-lbl">Orders to fulfil</div>
          <div className="kpi-num">{open.count ?? 0}</div>
        </div>
        <div className="kpi">
          <div className="kpi-lbl">Products in the shop</div>
          <div className="kpi-num">{live.count ?? 0}</div>
        </div>
      </div>

      <section className="admin-card">
        <h2>Latest orders</h2>
        {recent.data && recent.data.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {recent.data.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`}>{o.reference}</Link>
                    </td>
                    <td>{o.customer_name}</td>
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
          <p className="hint">No paid orders yet. They&apos;ll appear here as soon as a customer pays.</p>
        )}
        <p style={{ marginTop: "1rem" }}>
          <Link href="/admin/orders" className="text-link">
            All orders →
          </Link>
        </p>
      </section>

      <section className="admin-card">
        <h2>Low stock</h2>
        {lowStock.data && lowStock.data.length > 0 ? (
          <ul className="plain-list">
            {lowStock.data.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="text-link">
                  {p.name}
                </Link>{" "}
                — {p.stock === 0 ? <strong>sold out</strong> : `${p.stock} left`}
              </li>
            ))}
          </ul>
        ) : (
          <p className="hint">Every product has more than {LOW_STOCK} in stock.</p>
        )}
      </section>
    </>
  );
}
