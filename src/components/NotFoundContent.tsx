import Link from "next/link";

export function NotFoundContent() {
  return (
    <section className="section not-found">
      <p className="section-label">Error 404</p>
      <h1 className="section-title">We couldn&apos;t find that page</h1>
      <p className="section-sub">It may have moved, or the product may no longer be available.</p>
      <div className="not-found-actions">
        <Link href="/" className="btn-navy">
          Go to the home page
        </Link>
        <Link href="/shop" className="btn-outline">
          Browse the shop
        </Link>
      </div>
    </section>
  );
}
