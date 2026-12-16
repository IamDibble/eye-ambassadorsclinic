import type { Metadata } from "next";
import Link from "next/link";
import { ContactPanel } from "@/components/ContactPanel";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description:
    "Visit Eye Ambassadors Clinic at 6B De Square Complex, Ayetoro Road, Epe, Lagos. Call 0813 337 4478 or chat on WhatsApp.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        label="Contact"
        title="Visit or reach us"
        lead="We're in Ayetoro, Epe — in-between Ayetoro Mosque and Sapphire Grill."
        crumbs={[{ label: "Contact" }]}
      />
      <section className="section">
        <div className="contact-grid">
          <ContactPanel />
          <div>
            <iframe
              title="Map showing Eye Ambassadors Clinic, Ayetoro, Epe"
              src="https://maps.google.com/maps?q=Eye%20Ambassadors%20Clinic%20Ayetoro%20Epe%20Lagos&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ width: "100%", height: 380, border: 0, borderRadius: "var(--radius-lg)" }}
            />
            <div className="notice" style={{ marginTop: "1.2rem" }}>
              Have a question about an online order? Include your order reference (it starts with <strong>EA-</strong>)
              when you message us. You can also <Link href="/book" className="text-link">book an appointment</Link>.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
