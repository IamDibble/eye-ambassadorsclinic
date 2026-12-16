"use client";

import { useFormStatus } from "react-dom";
import { deleteProduct } from "@/app/admin/(dashboard)/products/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-outline btn-sm" disabled={pending}>
      {pending ? "Deleting…" : "Delete product"}
    </button>
  );
}

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteProduct}
      onSubmit={(e) => {
        if (!window.confirm(`Delete “${name}”? This can't be undone. Past orders keep their details.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Submit />
    </form>
  );
}
