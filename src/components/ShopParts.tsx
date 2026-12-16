import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/types";
import { EyeIcon, LockIcon, ReturnIcon, TruckIcon } from "./Icons";

export function ShopTabs({ active }: { active: Category | "all" }) {
  return (
    <nav className="shop-tabs" aria-label="Product categories">
      <Link href="/shop" className="shop-tab" aria-current={active === "all" ? "page" : undefined}>
        All products
      </Link>
      {CATEGORIES.map((c) => (
        <Link
          key={c.slug}
          href={`/shop/${c.slug}`}
          className="shop-tab"
          aria-current={active === c.slug ? "page" : undefined}
        >
          {c.short}
        </Link>
      ))}
    </nav>
  );
}

export function ShopAssurance() {
  return (
    <div className="shop-assurance">
      <div className="assurance">
        <LockIcon />
        <span>
          <strong>Secure payment</strong>
          Card, bank transfer or USSD via Paystack.
        </span>
      </div>
      <div className="assurance">
        <TruckIcon />
        <span>
          <strong>Nationwide delivery</strong>
          Or collect free from the clinic in Epe.
        </span>
      </div>
      <div className="assurance">
        <EyeIcon />
        <span>
          <strong>Optometrist-checked</strong>
          Prescription orders are reviewed by Dr. Aina&apos;s team.
        </span>
      </div>
      <div className="assurance">
        <ReturnIcon />
        <span>
          <strong>Easy returns</strong>
          7-day returns on unworn ready-to-wear items.{" "}
          <Link href="/delivery-returns" className="text-link">
            Details
          </Link>
        </span>
      </div>
    </div>
  );
}
