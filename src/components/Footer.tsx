import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/types";
import { cacheLife } from "next/cache";
import { site, whatsappLink } from "@/lib/site";
import { InstagramIcon, LinkedInIcon, WhatsAppIcon } from "./Icons";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Link href="/" className="footer-brand">
            <span className="footer-brand-icon">
              <Image src="/logo.png" alt="" width={40} height={40} />
            </span>
            <span className="footer-brand-name">{site.shortName}</span>
          </Link>
          <p className="footer-about">
            {site.motto}. Clinical eye care, quality eyewear and community eye-health education in
            Ayetoro, Epe — with delivery across Nigeria.
          </p>
          <div className="footer-social">
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <WhatsAppIcon size={16} />
            </a>
          </div>
        </div>

        <div>
          <p className="footer-heading">Clinic</p>
          <ul className="footer-links">
            <li><Link href="/about">About Dr. Aina</Link></li>
            <li><Link href="/services">Services</Link></li>
            <li><Link href="/book">Book an Appointment</Link></li>
            <li><Link href="/vision-hub">Vision Hub</Link></li>
            <li><Link href="/gallery">Gallery</Link></li>
          </ul>
        </div>

        <div>
          <p className="footer-heading">Shop</p>
          <ul className="footer-links">
            <li><Link href="/shop">All products</Link></li>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop/${c.slug}`}>{c.short}</Link>
              </li>
            ))}
            <li><Link href="/delivery-returns">Delivery &amp; Returns</Link></li>
          </ul>
        </div>

        <div className="footer-contact">
          <p className="footer-heading">Visit Us</p>
          <p>
            {site.address.line1}, {site.address.line2}
            <br />
            {site.address.city}
          </p>
          <p style={{ marginTop: "0.6rem" }}>
            {site.phones.map((p) => (
              <span key={p.tel}>
                <a href={`tel:${p.tel}`}>{p.display}</a>
                <br />
              </span>
            ))}
          </p>
          <p style={{ marginTop: "0.6rem" }}>Mon–Fri 8am–6pm · Sat 10am–4pm</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; <CopyrightYear /> {site.shortName}. Ayetoro, Epe, Lagos, Nigeria. ODORBN registered ·
          HEFAMAA certified.
        </p>
        <p>
          <Link href="/privacy">Privacy</Link> · <Link href="/delivery-returns">Delivery &amp; Returns</Link>
        </p>
      </div>
    </footer>
  );
}
