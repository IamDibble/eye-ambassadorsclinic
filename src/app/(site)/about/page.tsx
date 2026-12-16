import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, ShieldIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "About Dr. Peter Aina",
  description:
    "Meet Dr. Peter Aina and the Eye Ambassadors Clinic team in Ayetoro, Epe — ODORBN-registered, HEFAMAA-certified eye care with over ten years of experience.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="Who We Are"
        title="More than a clinic. A centre for vision health and education."
        lead="Eye Ambassadors Clinic brings specialist eye care, quality eyewear and community education together under one roof in Ayetoro, Epe."
        crumbs={[{ label: "About" }]}
      />

      <section className="section bg-off">
        <div className="about-grid">
          <div className="about-img-wrap fade-up">
            <Image
              className="about-img-main"
              src="/images/gallery-2.jpg"
              alt="Dr. Peter Aina, CEO of Eye Ambassadors Clinic"
              width={720}
              height={978}
              priority
              sizes="(max-width: 960px) 100vw, 42vw"
            />
            <div className="about-badge">
              <div className="badge-num">
                10<span>+</span>
              </div>
              <div className="badge-lbl">Years of Expertise</div>
            </div>
          </div>
          <div className="fade-up d1">
            <p className="section-label">Dr. Peter Aina · Optometrist</p>
            <h2 className="section-title">Your vision, managed one-on-one.</h2>
            <p className="section-sub" style={{ marginBottom: "1.2rem" }}>
              At Eye Ambassadors Clinic, your vision is managed directly by Dr. Peter Aina. With over ten years of
              experience in eye care, Dr. Aina provides a seamless, one-on-one experience that merges
              professional-grade clinical care with genuine community commitment.
            </p>
            <p className="section-sub">
              Dr. Aina and his team bridge the gap between specialist medical science and everyday eye care. Built
              on a foundation of empowerment and clinical precision, we provide Nigerians with the tools to see the
              world with total clarity.
            </p>
            <div className="reg-row">
              <span className="reg-tag">
                <ShieldIcon />
                ODORBN Registered
              </span>
              <span className="reg-tag">
                <ShieldIcon />
                HEFAMAA Certified
              </span>
            </div>
            <ul className="check-list">
              <li>
                <Check />
                Comprehensive eye exams using professional-grade instruments
              </li>
              <li>
                <Check />
                Curated designer eyewear for every age, face, and lifestyle
              </li>
              <li>
                <Check />
                Contact lens fittings and supply for new and existing wearers
              </li>
              <li>
                <Check />
                Eyewear delivery available nationwide across Nigeria
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="center">
          <p className="section-label">What We Stand For</p>
          <h2 className="section-title">Care, clarity and community</h2>
        </div>
        <div className="values-grid">
          <div className="value-card fade-up">
            <h3>Clinical precision</h3>
            <p>
              Accurate diagnosis with professional instruments, and honest advice on what your eyes actually need —
              nothing more.
            </p>
          </div>
          <div className="value-card fade-up d1">
            <h3>Personal care</h3>
            <p>
              You see the doctor, not a queue. Every visit is one-on-one, with time to ask questions and understand
              your results.
            </p>
          </div>
          <div className="value-card fade-up d2">
            <h3>Community education</h3>
            <p>
              Through the Vision Hub and our social channels, we share practical eye-health knowledge so problems
              are caught early.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="cta-band">
          <div>
            <h2>See the clinic for yourself.</h2>
            <p>6B De Square Complex, Ayetoro Road, Epe — between Ayetoro Mosque and Sapphire Grill.</p>
          </div>
          <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
            <Link href="/gallery" className="link-light">
              View gallery
            </Link>
            <Link href="/book" className="btn-gold">
              Book a visit
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
