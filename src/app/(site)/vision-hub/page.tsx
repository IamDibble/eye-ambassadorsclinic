import type { Metadata } from "next";
import Image from "next/image";
import { InstagramIcon, LinkedInIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { articles, eyeTips, socialPosts } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Vision Hub — Eye Health Education",
  description:
    "Eye-health tips, research insights and education from Dr. Peter Aina of Eye Ambassadors Clinic, Epe, Lagos.",
};

export default function VisionHubPage() {
  return (
    <>
      <PageHero
        label="The Vision Hub"
        title="Innovation • Research • Eye Health"
        lead="Practical eye-health knowledge for everyday life, and a look at how technology is shaping the future of eye care."
        crumbs={[{ label: "Vision Hub" }]}
      />

      <section className="section">
        <p className="section-label">Everyday Eye Health</p>
        <h2 className="section-title">Simple habits that protect your sight</h2>
        <div className="tips-grid">
          {eyeTips.map((t, i) => (
            <div key={t.title} className={`tip-card fade-up ${i % 2 ? "d1" : ""}`}>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </div>
          ))}
        </div>
        <p className="hint" style={{ marginTop: "1.2rem" }}>
          This is general information, not a diagnosis. If you notice sudden changes in your vision, eye pain, or
          flashes of light, seek care promptly.
        </p>
      </section>

      <section className="section bg-navy">
        <p className="section-label">Research &amp; Innovation</p>
        <h2 className="section-title">Insights from Dr. Aina</h2>
        <p className="section-sub">
          Explore how aerospace, robotics, and augmented reality are shaping the future of eye care.
        </p>
        <div className="knowledge-grid">
          {articles.map((a, i) => (
            <div key={a.href} className={`know-card fade-up ${i === 1 ? "d1" : i === 2 ? "d2" : ""}`}>
              <span className="know-tag">{a.tag}</span>
              <p className="know-q">{a.text}</p>
              <a href={a.href} target="_blank" rel="noopener noreferrer" className="know-cta">
                {a.cta} →
              </a>
            </div>
          ))}
        </div>
        <div className="center" style={{ marginTop: "3rem" }}>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-light">
            <LinkedInIcon />
            Follow on LinkedIn
          </a>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="section-label">The Visionary Feed</p>
            <h2 className="section-title">Follow Dr. Aina</h2>
            <p className="section-sub">
              Eye health education, tips, and clinic updates — straight from Dr. Aina&apos;s platforms.
            </p>
          </div>
          <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="btn-navy">
            <InstagramIcon />
            Follow on Instagram
          </a>
        </div>
        <div className="social-grid">
          {socialPosts.map((p, i) => (
            <a
              key={p.href}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`social-card fade-up ${i === 1 ? "d1" : i === 2 ? "d2" : ""}`}
            >
              <div className="social-thumb">
                <Image src={p.image} alt={p.alt} fill sizes="(max-width: 960px) 100vw, 33vw" />
              </div>
              <div className="social-body">
                <p className="social-platform">Instagram · @eyeambassadorsclinic</p>
                <p className="social-caption">{p.caption}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
