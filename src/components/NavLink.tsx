"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Only match this exact path, not the pages beneath it. */
  exact?: boolean;
};

function ActiveLink({ href, exact, ...rest }: Props) {
  const pathname = usePathname();
  const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
  return <Link href={href} aria-current={active ? "page" : undefined} {...rest} />;
}

/**
 * A nav link that marks itself `aria-current="page"` on the matching route.
 * The plain link is part of the static shell; the active state streams in.
 */
export function NavLink({ exact, ...linkProps }: Props) {
  return (
    <Suspense fallback={<Link {...linkProps} />}>
      <ActiveLink exact={exact} {...linkProps} />
    </Suspense>
  );
}
