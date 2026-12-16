import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="admin-card">
      <h2>Not found</h2>
      <p className="hint" style={{ marginBottom: "1rem" }}>
        That order or product doesn&apos;t exist. It may have been deleted.
      </p>
      <Link href="/admin" className="btn-outline btn-sm">
        Back to the dashboard
      </Link>
    </div>
  );
}
