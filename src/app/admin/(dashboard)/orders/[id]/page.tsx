import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { StatusForm } from "@/components/admin/StatusForm";
import { StatusPill } from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/admin/auth";
import { deliveryOption } from "@/lib/delivery";
import { formatDateTime, formatNaira } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/clients";
import type { Order, OrderItem } from "@/lib/types";
import { allowedStatuses } from "@/lib/admin/order-status";

export const metadata: Metadata = { title: "Order" };

const RX_MODE_LABEL: Record<string, string> = {
  upload: "Uploaded with the order",
  "on-file": "Use the record held at the clinic",
  "book-test": "Customer will come in for an eye test first",
};

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <>
      <p className="hint" style={{ marginBottom: "0.6rem" }}>
        <Link href="/admin/orders" className="text-link">
          ← All orders
        </Link>
      </p>
      <Suspense fallback={<AdminLoading />}>
        <OrderDetail params={params} />
      </Suspense>
    </>
  );
}

type FullOrder = Order & {
  order_items: OrderItem[];
  paystack_transaction: { channel?: string; id?: number; paid_at?: string } | null;
};

async function OrderDetail({ params }: Pick<PageProps<"/admin/orders/[id]">, "params">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();

  const { data, error } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the order: ${error.message}`);
  if (!data) notFound();
  const order = data as FullOrder;

  const delivery = deliveryOption(order.delivery_method);
  const isPaid = order.paid_at != null;
  const tel = order.phone.replace(/[^\d+]/g, "");
  const waNumber = tel.startsWith("+") ? tel.slice(1) : tel.startsWith("0") ? `234${tel.slice(1)}` : tel;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{order.reference}</h1>
          <p className="hint">Placed {formatDateTime(order.created_at)}</p>
        </div>
        <StatusPill status={order.status} />
      </div>

      {!isPaid && (
        <p className="notice notice-gold">
          This order hasn&apos;t been paid. Don&apos;t prepare or send anything until it shows as paid.
        </p>
      )}

      <div className="admin-form-grid">
        <div>
          <section className="admin-card">
            <h2>Items</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="num">Price</th>
                    <th className="num">Qty</th>
                    <th className="num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.order_items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.product_id ? (
                          <Link href={`/admin/products/${item.product_id}`}>{item.product_name}</Link>
                        ) : (
                          item.product_name
                        )}
                        {item.option_name && <div className="hint">{item.option_name}</div>}
                        {item.needs_prescription && <div className="hint">Made to prescription</div>}
                      </td>
                      <td className="num">{formatNaira(item.unit_price)}</td>
                      <td className="num">{item.quantity}</td>
                      <td className="num">{formatNaira(item.line_total)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={3}>Subtotal</td>
                    <td className="num">{formatNaira(order.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3}>Delivery</td>
                    <td className="num">{order.delivery_fee === 0 ? "Free" : formatNaira(order.delivery_fee)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3}>
                      <strong>Total</strong>
                    </td>
                    <td className="num">
                      <strong>{formatNaira(order.total)}</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="admin-card">
            <h2>Customer &amp; delivery</h2>
            <dl className="dl">
              <dt>Name</dt>
              <dd>{order.customer_name}</dd>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${tel}`} className="text-link">
                  {order.phone}
                </a>{" "}
                ·{" "}
                <a
                  href={whatsappLink(`Hello ${order.customer_name}, this is Eye Ambassadors about your order ${order.reference}.`, waNumber)}
                  className="text-link"
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp
                </a>
              </dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${order.email}?subject=Your Eye Ambassadors order ${order.reference}`} className="text-link">
                  {order.email}
                </a>
              </dd>
              <dt>Delivery</dt>
              <dd>{delivery?.label ?? order.delivery_method}</dd>
              {order.address && (
                <>
                  <dt>Address</dt>
                  <dd>
                    {order.address}
                    <br />
                    {[order.city, order.state].filter(Boolean).join(", ")}
                  </dd>
                </>
              )}
              {order.notes && (
                <>
                  <dt>Customer notes</dt>
                  <dd style={{ whiteSpace: "pre-wrap" }}>{order.notes}</dd>
                </>
              )}
            </dl>
          </section>
        </div>

        <div>
          <section className="admin-card">
            <h2>Status</h2>
            <StatusForm orderId={order.id} status={order.status} allowed={allowedStatuses(isPaid)} />
          </section>

          <section className="admin-card">
            <h2>Payment</h2>
            <dl className="dl">
              <dt>Paid</dt>
              <dd>{order.paid_at ? formatDateTime(order.paid_at) : "Not paid"}</dd>
              {order.paystack_transaction?.channel && (
                <>
                  <dt>Method</dt>
                  <dd style={{ textTransform: "capitalize" }}>{order.paystack_transaction.channel.replace(/_/g, " ")}</dd>
                </>
              )}
              <dt>Paystack ref.</dt>
              <dd>{order.reference}</dd>
            </dl>
          </section>

          {order.prescription_mode && (
            <section className="admin-card">
              <h2>Prescription</h2>
              <p style={{ marginBottom: "0.8rem" }}>{RX_MODE_LABEL[order.prescription_mode] ?? order.prescription_mode}</p>
              {order.prescription_path && <PrescriptionLink path={order.prescription_path} />}
            </section>
          )}
        </div>
      </div>
    </>
  );
}

/** Prescriptions are private: show a link that works for 10 minutes. */
async function PrescriptionLink({ path }: { path: string }) {
  await requireAdmin();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <p className="hint">Add SUPABASE_SERVICE_ROLE_KEY to view prescription files.</p>;
  }
  const { data, error } = await createServiceClient().storage.from("prescriptions").createSignedUrl(path, 600);
  if (error || !data) return <p className="notice notice-error">Couldn&apos;t load the prescription file.</p>;
  return (
    <>
      <a href={data.signedUrl} className="btn-outline btn-sm" target="_blank" rel="noopener noreferrer">
        View prescription
      </a>
      <p className="hint" style={{ marginTop: "0.5rem" }}>
        The link expires after 10 minutes. Reload this page for a new one.
      </p>
    </>
  );
}
