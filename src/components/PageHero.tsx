import Link from "next/link";
import type { ReactNode } from "react";

type Crumb = { href?: string; label: string };

export function PageHero({
  label,
  title,
  lead,
  crumbs,
}: {
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  crumbs?: Crumb[];
}) {
  const trail: Crumb[] = [{ href: "/", label: "Home" }, ...(crumbs ?? [])];
  return (
    <header className="page-hero">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          {trail.map((c, i) => (
            <li key={i}>
              {c.href && i < trail.length - 1 ? (
                <Link href={c.href}>{c.label}</Link>
              ) : (
                <span aria-current={i === trail.length - 1 ? "page" : undefined}>{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {label && <p className="section-label">{label}</p>}
      <h1 className="page-title">{title}</h1>
      {lead && <p className="page-lead">{lead}</p>}
    </header>
  );
}
