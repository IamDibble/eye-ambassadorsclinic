import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { services } from "@/lib/content";

export const metadata: Metadata = {
  title: "Eye Care Services",
  description:
    "Comprehensive eye exams, refraction tests, glaucoma management, cataract screening, contact lens fitting and an optical boutique in Epe, Lagos.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        label="What We Do"
        title="Clinical Services"
        lead="Expert eye care from a registered optometrist — using professional instruments for accurate diagnosis and management."
        crumbs={[{ label: "Services" }]}
      />

      <section className="section">
        <div className="services-grid" style={{ marginTop: 0 }}>
          {services.map((s, i) => (
            <article
              key={s.slug}
              id={s.slug}
              className={`service-card fade-up ${i % 3 === 1 ? "d1" : i % 3 === 2 ? "d2" : ""}`}
            >
              <div className="svc-icon">{s.icon}</div>
              <h2 className="svc-name">{s.name}</h2>
              <p className="svc-desc">{s.summary}</p>
              <ul className="svc-more">
                {s.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section bg-off">
        <p className="section-label">Your Visit</p>
        <h2 className="section-title">What to expect</h2>
        <p className="section-sub">Walk-ins are welcome, but booking ahead guarantees your slot.</p>
        <div className="steps">
          <div className="step fade-up">
            <h3>Book or walk in</h3>
            <p>Book online or on WhatsApp, or simply walk in during opening hours.</p>
          </div>
          <div className="step fade-up d1">
            <h3>Tell us about your eyes</h3>
            <p>Share any symptoms, concerns, and your current glasses or prescription if you have one.</p>
          </div>
          <div className="step fade-up d2">
            <h3>Your examination</h3>
            <p>Dr. Aina examines your eyes and explains the findings in plain language.</p>
          </div>
          <div className="step fade-up">
            <h3>Your plan</h3>
            <p>Get your prescription, treatment plan or referral — and choose eyewear in-clinic or online.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="cta-band">
          <div>
            <h2>Ready to book your eye exam?</h2>
            <p>Mon–Fri 8:00 AM – 6:00 PM · Sat 10:00 AM – 4:00 PM</p>
          </div>
          <Link href="/book" className="btn-gold">
            Book an appointment
          </Link>
        </div>
      </section>
    </>
  );
}
