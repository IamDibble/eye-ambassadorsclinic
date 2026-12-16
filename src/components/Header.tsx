"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { useCart } from "@/lib/cart-store";
import { mainNav, site } from "@/lib/site";
import { BagIcon, CloseIcon, MenuIcon } from "./Icons";
import { NavLink } from "./NavLink";

export function Header() {
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when any link inside it is followed.
  const closeOnLink = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
  };

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <nav className={`site-nav${scrolled ? " scrolled" : ""}`} aria-label="Main">
        <Link href="/" className="nav-logo" aria-label={`${site.name} — home`}>
          <Image src="/logo.png" alt="" width={48} height={48} priority />
          <span className="nav-logo-text">
            <span className="nav-logo-name">{site.name}</span>
            <span className="nav-logo-tag">{site.tagline}</span>
          </span>
        </Link>

        <ul className="nav-links">
          {mainNav.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href}>{item.label}</NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <Link href="/book" className="btn-navy btn-sm nav-book">
            Book Appointment
          </Link>
          <Link href="/cart" className="nav-cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            <BagIcon />
            {count > 0 && <span className="nav-cart-count">{count}</span>}
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`mobile-menu${menuOpen ? " open" : ""}`}
        hidden={!menuOpen}
        onClick={closeOnLink}
      >
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          {mainNav.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href}>{item.label}</NavLink>
            </li>
          ))}
        </ul>
        <Link href="/book" className="btn-navy">
          Book Appointment
        </Link>
      </div>
    </>
  );
}
