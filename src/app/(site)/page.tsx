import Image from "next/image";
import Link from "next/link";
import { CalendarIcon, Check, CheckCircleIcon, ShieldIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { articles, services } from "@/lib/content";
import { getFeaturedProducts } from "@/lib/products";
import { CATEGORIES } from "@/lib/types";

const categoryImages: Record<string, string> = {
  frames: "/images/gallery-5.jpg",
  sunglasses: "/images/eyewear-2.jpg",
  "contact-lenses": "/images/eyewear-3.jpg",
};

export default async function HomePage() {
  const featured = await getFeaturedProducts(4);

  return (
    <>
      <section className="hero">
        <div className="hero-left">
          <p className="eyebrow">
            <span />
            Dr. Peter Aina · Optometrist
          </p>
          <h1 className="hero-title">
            Your Vision
            <br />
            <em>Our</em>
            <br />
            <span className="gold-word">Mission.</span>
          </h1>
          <p className="hero-sub">
            At Eye Ambassadors Clinic, your vision is managed directly by Dr. Peter Aina.{" "}
            <strong>With over ten years of experience in eye care,</strong> Dr. Aina provides a seamless,
            one-on-one experience that merges professional-grade clinical care with genuine community commitment.
          </p>
          <div className="hero-actions">
            <Link href="/book" className="btn-navy">
              <CalendarIcon />
              Book Appointment
            </Link>
            <Link href="/shop" className="btn-outline">
              Shop Eyewear
            </Link>
          </div>
          <div className="hero-creds">
            <span className="cred-pill">
              <ShieldIcon />
              ODORBN Registered
            </span>
            <span className="cred-pill">
              <ShieldIcon />
              HEFAMAA Certified
            </span>
            <span className="cred-pill">
              <CheckCircleIcon />
              Walk-ins Welcome
            </span>
          </div>
        </div>
        <div className="hero-right">
          <Image
            src="/images/hero.jpg"
            alt="Dr. Peter Aina at Eye Ambassadors Clinic, Epe, Lagos"
            fill
            priority
            sizes="(max-width: 600px) 100vw, 50vw"
          />
        </div>
      </section>

      <div className="stats-bar">
        <div className="stat-item">
          <div className="stat-num">
            10<span>+</span>
          </div>
          <div className="stat-lbl">Years of Practice</div>
        </div>
        <div className="stat-item">
          <div className="stat-num" style={{ color: "var(--gold)" }}>
            6
          </div>
          <div className="stat-lbl">Clinical Services</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">2</div>
          <div className="stat-lbl">Regulatory Bodies</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">
            100<span>%</span>
          </div>
          <div className="stat-lbl">Committed to Clarity</div>
        </div>
      </div>

      <section className="section bg-off">
        <div className="about-grid">
          <div className="about-img-wrap fade-up">
            <Image
              className="about-img-main"
              src="/images/about.jpg"
              alt="Dr. Peter Aina examining a patient's eyes"
              width={720}
              height={1280}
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
            <p className="section-label">Who We Are</p>
            <h2 className="section-title">
              More Than a Clinic.
              <br />
              Your Vision Our Mission.
            </h2>
            <p className="section-sub">
              Eye Ambassadors Clinic is more than an eye clinic — it&apos;s a centre for vision health and education.
              Dr. Peter Aina and his team bridge the gap between specialist medical science and everyday eye care.
            </p>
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
                Eyewear and lens delivery available nationwide across Nigeria
              </li>
            </ul>
            <p style={{ marginTop: "2rem" }}>
              <Link href="/about" className="text-link">
                Meet Dr. Aina →
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="section-label">What We Do</p>
            <h2 className="section-title">Clinical Services</h2>
            <p className="section-sub">
              Expert eye care from a registered optometrist — using professional instruments for accurate diagnosis
              and management.
            </p>
          </div>
          <Link href="/services" className="btn-outline">
            All services
          </Link>
        </div>
        <div className="services-grid">
          {services.map((s, i) => (
            <div key={s.slug} className={`service-card fade-up ${i % 3 === 1 ? "d1" : i % 3 === 2 ? "d2" : ""}`}>
              <div className="svc-icon">{s.icon}</div>
              <h3 className="svc-name">{s.name}</h3>
              <p className="svc-desc">{s.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-off">
        <div className="section-head">
          <div>
            <p className="section-label">Optical Boutique — Now Online</p>
            <h2 className="section-title">Shop Eyewear &amp; Lenses</h2>
            <p className="section-sub">
              Every frame is selected for quality, durability, and style. Order online, pay securely with Paystack,
              and collect in Epe or get it delivered anywhere in Nigeria.
            </p>
          </div>
          <Link href="/shop" className="btn-navy">
            Visit the shop
          </Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((c, i) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} className={`category-card fade-up ${i === 1 ? "d1" : i === 2 ? "d2" : ""}`}>
              <div className="thumb">
                <Image src={categoryImages[c.slug]} alt="" fill sizes="(max-width: 600px) 100vw, 33vw" />
              </div>
              <span className="cat-tag">{c.short}</span>
              <h3 className="cat-name">{c.label}</h3>
              <p className="cat-desc">{c.blurb}</p>
              <span className="cat-cta">Shop {c.short.toLowerCase()} →</span>
            </Link>
          ))}
        </div>

        {featured.length > 0 && (
          <>
            <h3 className="section-title" style={{ fontSize: "1.6rem", margin: "3.5rem 0 1.5rem" }}>
              Popular right now
            </h3>
            <div className="product-grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="section bg-navy">
        <p className="section-label">The Vision Hub</p>
        <h2 className="section-title">Innovation • Research • Eye Health</h2>
        <p className="section-sub">
          Explore how aerospace, robotics, and augmented reality are shaping the future of eye care, by Dr. Aina
          Peter.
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
          <Link href="/vision-hub" className="link-light">
            Visit the Vision Hub
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="cta-band fade-up">
          <div>
            <h2>Not sure what you need? Start with an eye exam.</h2>
            <p>Walk-ins are welcome, but booking ahead guarantees your slot.</p>
          </div>
          <Link href="/book" className="btn-gold">
            Book an appointment
          </Link>
        </div>
      </section>
    </>
  );
}
