export function AdminLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="admin-card" aria-busy="true">
      <p className="hint">{label}</p>
    </div>
  );
}
