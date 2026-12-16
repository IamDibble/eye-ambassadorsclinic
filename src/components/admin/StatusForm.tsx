"use client";

import { useActionState } from "react";
import { updateOrderStatus, type StatusState } from "@/app/admin/(dashboard)/orders/actions";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

export function StatusForm({
  orderId,
  status,
  allowed,
}: {
  orderId: string;
  status: OrderStatus;
  allowed: OrderStatus[];
}) {
  const [state, action, pending] = useActionState<StatusState, FormData>(updateOrderStatus, {});
  const options = ORDER_STATUSES.filter((s) => allowed.includes(s.value) || s.value === status);

  return (
    <form action={action} className="form">
      <input type="hidden" name="orderId" value={orderId} />
      <div className="form-group">
        <label htmlFor="status">Order status</label>
        <select id="status" name="status" defaultValue={status} key={status}>
          {options.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn-navy btn-sm" disabled={pending}>
        {pending ? "Saving…" : "Update status"}
      </button>
      {state.error && (
        <p className="notice notice-error" role="alert">
          {state.error}
        </p>
      )}
      {state.saved && !pending && (
        <p className="notice notice-success" role="status">
          Status updated.
        </p>
      )}
    </form>
  );
}
